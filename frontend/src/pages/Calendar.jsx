import React, { useState, useEffect } from 'react';
import { calendarService } from '../services/quizService';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [dateNotes, setDateNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal form states
  const [showEventModal, setShowEventModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [activeEventId, setActiveEventId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1; // 1-12

  useEffect(() => {
    fetchEvents();
  }, [year, month]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const data = await calendarService.getEvents(year, month);
      if (data.success) {
        setEvents(data.events || []);
        setDateNotes(data.date_notes || []);
      }
    } catch (err) {
      console.error('Failed to load events:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 2, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const openCreateModal = (dateStr) => {
    setModalMode('create');
    setActiveEventId(null);
    setTitle('');
    setDescription('');
    setEventDate(dateStr || new Date().toISOString().split('T')[0]);
    setCompleted(false);
    setShowEventModal(true);
  };

  const openEditModal = (event, e) => {
    if (e) e.stopPropagation();
    setModalMode('edit');
    setActiveEventId(event.id);
    setTitle(event.title || '');
    setDescription(event.description || '');
    setEventDate(event.event_date ? event.event_date.split('T')[0] : '');
    setCompleted(Boolean(event.completed));
    setShowEventModal(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    if (!title.trim() || !eventDate) return;

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        event_date: eventDate,
        completed
      };

      if (modalMode === 'edit' && activeEventId) {
        await calendarService.updateEvent(activeEventId, payload);
      } else {
        await calendarService.createEvent(payload);
      }
      setShowEventModal(false);
      fetchEvents();
    } catch (err) {
      alert('Error saving event: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEvent = async (eventId, e) => {
    if (e) e.stopPropagation();
    try {
      await calendarService.toggleEvent(eventId);
      setEvents(prev => prev.map(ev => ev.id === eventId ? { ...ev, completed: !ev.completed } : ev));
    } catch (err) {
      console.error('Error toggling event:', err);
    }
  };

  const handleDeleteEvent = async (eventId, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm('Delete this study event?')) return;
    try {
      await calendarService.deleteEvent(eventId);
      setEvents(prev => prev.filter(ev => ev.id !== eventId));
      if (showEventModal) setShowEventModal(false);
    } catch (err) {
      alert('Error deleting event: ' + err.message);
    }
  };

  // Build Calendar Matrix
  const firstDayOfMonth = new Date(year, month - 1, 1).getDay(); // 0 is Sunday
  const daysInMonth = new Date(year, month, 0).getDate();
  const prevMonthDays = new Date(year, month - 1, 0).getDate();

  const daysArray = [];
  // Previous month trailing days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    daysArray.push({
      dayNumber: prevMonthDays - i,
      isCurrentMonth: false,
      dateStr: ''
    });
  }
  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    const dStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    daysArray.push({
      dayNumber: i,
      isCurrentMonth: true,
      dateStr: dStr
    });
  }
  // Next month leading days to fill up complete weeks (42 cells)
  const remaining = 42 - daysArray.length;
  for (let i = 1; i <= remaining; i++) {
    daysArray.push({
      dayNumber: i,
      isCurrentMonth: false,
      dateStr: ''
    });
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  return (
    <div className="calendar-page pb-5">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Notes Calendar & Study Planner</h3>
          <p className="text-secondary small mb-0">
            Schedule revision milestones, link study notes to calendar days, and track daily exam targets.
          </p>
        </div>

        <button
          onClick={() => openCreateModal(todayStr)}
          className="btn btn-ds-primary btn-sm px-3 py-2 d-flex align-items-center gap-2"
        >
          <i className="bi bi-calendar-plus-fill"></i>
          <span>Add Study Event</span>
        </button>
      </div>

      {/* Calendar Navigation Bar */}
      <div className="card ds-card p-3 mb-3">
        <div className="d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <h4 className="fw-bold mb-0 text-primary">{monthName} {year}</h4>
          </div>

          <div className="d-flex align-items-center gap-1">
            <button onClick={handleToday} className="btn btn-sm btn-outline-secondary me-2">
              Today
            </button>
            <button onClick={handlePrevMonth} className="btn btn-sm btn-outline-secondary p-2" title="Previous Month">
              <i className="bi bi-chevron-left"></i>
            </button>
            <button onClick={handleNextMonth} className="btn btn-sm btn-outline-secondary p-2" title="Next Month">
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      {loading ? (
        <LoadingSpinner message="Loading planner milestones..." />
      ) : (
        <div className="calendar-grid shadow-sm mb-4">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="calendar-header-cell">
              {d}
            </div>
          ))}

          {daysArray.map((cell, idx) => {
            const isToday = cell.dateStr === todayStr;
            const dayEvents = events.filter(e => e.event_date?.split('T')[0] === cell.dateStr);
            const dayNotes = dateNotes.filter(n => n.note_date?.split('T')[0] === cell.dateStr);

            return (
              <div
                key={idx}
                onClick={() => cell.isCurrentMonth && openCreateModal(cell.dateStr)}
                className={`calendar-day-cell ${!cell.isCurrentMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}`}
              >
                <div className="d-flex align-items-center justify-content-between mb-1">
                  <span
                    className={`small fw-bold ${
                      isToday
                        ? 'badge rounded-circle bg-primary text-white p-1'
                        : cell.isCurrentMonth
                        ? 'text-secondary'
                        : 'text-muted'
                    }`}
                    style={isToday ? { width: 22, height: 22, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' } : {}}
                  >
                    {cell.dayNumber}
                  </span>
                  {cell.isCurrentMonth && (
                    <button
                      className="btn btn-link btn-sm p-0 text-muted opacity-0 hover-opacity"
                      onClick={(e) => { e.stopPropagation(); openCreateModal(cell.dateStr); }}
                      title="Add target on this date"
                    >
                      <i className="bi bi-plus-circle"></i>
                    </button>
                  )}
                </div>

                {/* Event Tags */}
                <div className="d-flex flex-column gap-1 overflow-hidden" style={{ maxHeight: 72 }}>
                  {dayEvents.map(ev => (
                    <div
                      key={ev.id}
                      onClick={(e) => openEditModal(ev, e)}
                      className={`badge text-truncate text-start px-2 py-1 rounded-2 transition ${
                        ev.completed
                          ? 'bg-secondary bg-opacity-25 text-decoration-line-through text-muted'
                          : 'bg-primary bg-opacity-15 text-primary border border-primary border-opacity-25'
                      }`}
                      style={{ fontSize: '0.68rem', cursor: 'pointer' }}
                      title={ev.title}
                    >
                      <i className={`bi ${ev.completed ? 'bi-check2' : 'bi-circle'} me-1`}></i>
                      {ev.title}
                    </div>
                  ))}

                  {/* Notes Associated with this date */}
                  {dayNotes.map(n => (
                    <div
                      key={`note-${n.id}`}
                      className="badge bg-success bg-opacity-15 text-success text-truncate text-start px-2 py-1 rounded-2"
                      style={{ fontSize: '0.65rem' }}
                      title={`Note: ${n.title}`}
                    >
                      <i className="bi bi-journal-text me-1"></i>
                      {n.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Event Details / Edit Modal */}
      {showEventModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content ds-card p-3" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">
                  {modalMode === 'edit' ? 'Edit Study Milestone' : 'Schedule Study Activity'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowEventModal(false)}></button>
              </div>

              <form onSubmit={handleSaveEvent}>
                <div className="modal-body py-3">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-muted">Activity / Topic Title</label>
                    <input
                      type="text"
                      className="form-control ds-input"
                      placeholder="e.g. Revise National Education Policy, Read Hindu Editorial"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-muted">Target Date</label>
                    <input
                      type="date"
                      className="form-control ds-input"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-muted">Study Notes / Agenda (Optional)</label>
                    <textarea
                      className="form-control ds-input"
                      rows="3"
                      placeholder="Focus areas, chapter sub-topics, revision checklist..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    ></textarea>
                  </div>

                  {modalMode === 'edit' && (
                    <div className="form-check form-switch mb-3">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="completedSwitch"
                        checked={completed}
                        onChange={(e) => setCompleted(e.target.checked)}
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="completedSwitch">
                        Mark as Completed
                      </label>
                    </div>
                  )}
                </div>

                <div className="modal-footer border-0 pt-0 d-flex justify-content-between">
                  {modalMode === 'edit' ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(activeEventId)}
                      className="btn btn-outline-danger btn-sm"
                    >
                      <i className="bi bi-trash3-fill me-1"></i> Delete
                    </button>
                  ) : <div />}

                  <div className="d-flex gap-2">
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setShowEventModal(false)}>
                      Cancel
                    </button>
                    <button type="submit" disabled={saving} className="btn btn-ds-primary btn-sm px-3">
                      {saving ? 'Saving...' : modalMode === 'edit' ? 'Update Event' : 'Save Milestone'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
