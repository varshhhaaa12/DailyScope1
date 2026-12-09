import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { notesService } from '../services/notesService';
import QuillEditor from '../components/QuillEditor';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const DEFAULT_CATEGORIES = [
  'General',
  'National Affairs',
  'International Affairs',
  'Politics and Governance',
  'Economy and Finance',
  'Science and Technology',
  'Environment',
  'Sports'
];

export default function Notes() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedNoteId = searchParams.get('id');

  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // Form fields for active note
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [noteDate, setNoteDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadNotes();
  }, [filterCategory]);

  const loadNotes = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterCategory !== 'All') params.category = filterCategory;
      if (searchQuery.trim()) params.q = searchQuery.trim();

      const data = await notesService.getNotes(params);
      if (data.success) {
        setNotes(data.notes || []);
        if (data.notes.length > 0) {
          const match = requestedNoteId
            ? data.notes.find(n => n.id === parseInt(requestedNoteId))
            : data.notes[0];
          selectNote(match || data.notes[0]);
        } else {
          clearEditor();
        }
      }
    } catch (err) {
      console.error('Failed to load notes:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectNote = (note) => {
    setSelectedNote(note);
    setTitle(note.title || '');
    setContent(note.content || '');
    setCategory(note.category || 'General');
    setNoteDate(note.note_date ? note.note_date.split('T')[0] : new Date().toISOString().split('T')[0]);
    setSaveSuccessMsg('');
  };

  const clearEditor = () => {
    setSelectedNote(null);
    setTitle('');
    setContent('');
    setCategory('General');
    setNoteDate(new Date().toISOString().split('T')[0]);
    setSaveSuccessMsg('');
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!title.trim()) {
      alert('Please enter a note title.');
      return;
    }

    setSaving(true);
    setSaveSuccessMsg('');
    try {
      const payload = {
        title: title.trim(),
        content: content,
        category: category,
        note_date: noteDate
      };

      if (selectedNote && selectedNote.id) {
        // Update existing
        const res = await notesService.updateNote(selectedNote.id, payload);
        if (res.success) {
          setSelectedNote(res.note);
          setNotes(prev => prev.map(n => n.id === res.note.id ? res.note : n));
          setSaveSuccessMsg('Note saved successfully!');
        }
      } else {
        // Create new
        const res = await notesService.createNote(payload);
        if (res.success) {
          setSelectedNote(res.note);
          setNotes(prev => [res.note, ...prev]);
          setSaveSuccessMsg('New study note created!');
        }
      }
      setTimeout(() => setSaveSuccessMsg(''), 3000);
    } catch (err) {
      console.error('Failed to save note:', err);
      alert('Error saving note: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedNote) return;
    if (!window.confirm(`Are you sure you want to delete note "${selectedNote.title}"?`)) return;

    try {
      await notesService.deleteNote(selectedNote.id);
      const remaining = notes.filter(n => n.id !== selectedNote.id);
      setNotes(remaining);
      if (remaining.length > 0) {
        selectNote(remaining[0]);
      } else {
        clearEditor();
      }
    } catch (err) {
      console.error('Failed to delete note:', err);
      alert('Error deleting note: ' + err.message);
    }
  };

  // Requirement 11: PDF Export Using jsPDF
  const handleExportPDF = () => {
    if (!title.trim() && !content.trim()) {
      alert('Note has no content to export.');
      return;
    }

    setIsExportingPdf(true);
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - margin * 2;
      let y = margin;

      // Header Banner / Logo
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(37, 99, 235); // DailyScope blue
      doc.text('DailyScope — Current Affairs Study Notes', margin, y);
      y += 8;

      // Subtitle line
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      const exportDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      doc.text(`Category: ${category} | Associated Date: ${noteDate} | Exported: ${exportDate}`, margin, y);
      y += 5;

      // Divider line
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(margin, y, pageWidth - margin, y);
      y += 10;

      // Note Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      const titleLines = doc.splitTextToSize(title, contentWidth);
      doc.text(titleLines, margin, y);
      y += titleLines.length * 7 + 4;

      // Convert HTML content into formatted plain text paragraphs
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = content;

      // Extract text blocks
      const children = Array.from(tempDiv.children);
      const elementsToProcess = children.length > 0 ? children : [tempDiv];

      doc.setTextColor(51, 65, 85);

      elementsToProcess.forEach(el => {
        const tagName = el.tagName?.toLowerCase();
        const text = el.innerText?.trim();
        if (!text) return;

        // Check if near bottom of page
        if (y > pageHeight - margin - 15) {
          doc.addPage();
          y = margin;
        }

        if (tagName === 'h1' || tagName === 'h2') {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(13);
          doc.setTextColor(15, 23, 42);
          y += 3;
          const lines = doc.splitTextToSize(text, contentWidth);
          doc.text(lines, margin, y);
          y += lines.length * 6 + 3;
        } else if (tagName === 'h3' || tagName === 'h4') {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(11);
          doc.setTextColor(30, 41, 59);
          y += 2;
          const lines = doc.splitTextToSize(text, contentWidth);
          doc.text(lines, margin, y);
          y += lines.length * 5 + 2;
        } else if (tagName === 'ul' || tagName === 'ol') {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          doc.setTextColor(51, 65, 85);
          const listItems = Array.from(el.querySelectorAll('li'));
          listItems.forEach((li, idx) => {
            if (y > pageHeight - margin - 10) {
              doc.addPage();
              y = margin;
            }
            const bullet = tagName === 'ol' ? `${idx + 1}. ` : '• ';
            const bulletLines = doc.splitTextToSize(bullet + li.innerText.trim(), contentWidth - 5);
            doc.text(bulletLines, margin + 4, y);
            y += bulletLines.length * 5 + 2;
          });
        } else if (tagName === 'blockquote') {
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(10);
          doc.setTextColor(71, 85, 105);
          const lines = doc.splitTextToSize(`"${text}"`, contentWidth - 10);
          doc.setDrawColor(37, 99, 235);
          doc.setLineWidth(1);
          doc.line(margin + 2, y - 2, margin + 2, y + lines.length * 5);
          doc.text(lines, margin + 6, y);
          y += lines.length * 5 + 4;
        } else {
          // Standard Paragraph
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          doc.setTextColor(51, 65, 85);
          const lines = doc.splitTextToSize(text, contentWidth);
          doc.text(lines, margin, y);
          y += lines.length * 5 + 4;
        }
      });

      // Page numbering footer on all pages
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Page ${i} of ${pageCount} | DailyScope Study Hub`,
          pageWidth / 2,
          pageHeight - 10,
          { align: 'center' }
        );
      }

      const sanitizedFilename = title.replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 30) || 'StudyNote';
      doc.save(`${sanitizedFilename}.pdf`);
    } catch (err) {
      console.error('PDF generation error:', err);
      alert('Failed to generate PDF: ' + err.message);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const filteredNotes = notes.filter(n =>
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (n.content && n.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="notes-page pb-5">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Study Notes & Rich-Text Editor</h3>
          <p className="text-secondary small mb-0">
            Organize conceptual summaries, editorial analyses, and syllabus points with instant PDF export.
          </p>
        </div>

        <button
          onClick={clearEditor}
          className="btn btn-ds-primary btn-sm px-3 py-2 d-flex align-items-center gap-2"
        >
          <i className="bi bi-plus-lg"></i>
          <span>Create New Note</span>
        </button>
      </div>

      <div className="row g-4">
        {/* Left Column: Notes List & Filter */}
        <div className="col-lg-4">
          <div className="card ds-card p-3 mb-3">
            {/* Search notes */}
            <div className="position-relative mb-2">
              <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
              <input
                type="text"
                className="form-control form-control-sm ds-input ps-5"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Category Filter */}
            <select
              className="form-select form-select-sm ds-input"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {DEFAULT_CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Notes Scrollable List */}
          <div className="card ds-card p-2 overflow-y-auto" style={{ maxHeight: 620 }}>
            {loading ? (
              <LoadingSpinner message="Loading notes..." />
            ) : filteredNotes.length === 0 ? (
              <div className="p-4 text-center text-muted small">
                No study notes match your criteria.
              </div>
            ) : (
              <div className="d-flex flex-column gap-1">
                {filteredNotes.map((n) => {
                  const isSelected = selectedNote?.id === n.id;
                  return (
                    <div
                      key={n.id}
                      onClick={() => selectNote(n)}
                      className={`p-3 rounded-3 cursor-pointer transition border text-start ${
                        isSelected ? 'border-primary' : ''
                      }`}
                      style={{
                        cursor: 'pointer',
                        backgroundColor: isSelected ? 'var(--brand-primary-light)' : 'var(--bg-surface)',
                        borderColor: isSelected ? 'var(--brand-primary)' : 'var(--border-color)'
                      }}
                    >
                      <div className="d-flex align-items-center justify-content-between mb-1">
                        <span className="badge bg-secondary bg-opacity-10 text-secondary" style={{ fontSize: '0.68rem' }}>
                          {n.category || 'General'}
                        </span>
                        <span className="text-muted" style={{ fontSize: '0.68rem' }}>
                          {n.note_date || 'No Date'}
                        </span>
                      </div>
                      <h6 className="fw-semibold text-truncate mb-1" style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                        {n.title}
                      </h6>
                      <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>
                        {n.content?.replace(/<[^>]*>/g, '') || 'Empty note'}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Active Note Quill Editor */}
        <div className="col-lg-8">
          <div className="card ds-card p-4">
            <form onSubmit={handleSave}>
              {/* Note Metadata Fields */}
              <div className="row g-2 mb-3">
                <div className="col-md-7">
                  <label className="form-label small fw-semibold text-muted mb-1">Note Title</label>
                  <input
                    type="text"
                    className="form-control ds-input fw-semibold"
                    placeholder="e.g. Monetary Policy Framework & RBI Tools Summary"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-semibold text-muted mb-1">Category</label>
                  <select
                    className="form-select ds-input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {DEFAULT_CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-2">
                  <label className="form-label small fw-semibold text-muted mb-1">Study Date</label>
                  <input
                    type="date"
                    className="form-control ds-input"
                    value={noteDate}
                    onChange={(e) => setNoteDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Quill Rich-Text Editor */}
              <div className="mb-3">
                <QuillEditor
                  value={content}
                  onChange={setContent}
                  placeholder="Draft detailed exam revision points, quotes, lists, and analytical arguments..."
                />
              </div>

              {/* Action Toolbar */}
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 border-top" style={{ borderColor: 'var(--border-color)' }}>
                <div className="d-flex align-items-center gap-2">
                  {/* Save button */}
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn btn-ds-primary btn-sm px-4 py-2 d-flex align-items-center gap-2"
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status"></span>
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <i className="bi bi-floppy-fill"></i>
                        <span>{selectedNote ? 'Save Changes' : 'Create Note'}</span>
                      </>
                    )}
                  </button>

                  {/* PDF Export Button (Requirement 11) */}
                  <button
                    type="button"
                    onClick={handleExportPDF}
                    disabled={isExportingPdf || !title}
                    className="btn btn-ds-outline btn-sm px-3 py-2 d-flex align-items-center gap-2 text-danger"
                    title="Export Note as PDF"
                  >
                    <i className="bi bi-file-earmark-pdf-fill"></i>
                    <span>{isExportingPdf ? 'Exporting...' : 'Export PDF'}</span>
                  </button>

                  {/* Delete button */}
                  {selectedNote && (
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="btn btn-outline-danger btn-sm px-3 py-2"
                      title="Delete Note"
                    >
                      <i className="bi bi-trash3-fill"></i>
                    </button>
                  )}
                </div>

                {/* Status indicator */}
                {saveSuccessMsg && (
                  <span className="text-success small fw-semibold animate-fade">
                    <i className="bi bi-check-circle-fill me-1"></i> {saveSuccessMsg}
                  </span>
                )}
                {selectedNote && !saveSuccessMsg && (
                  <span className="text-muted small" style={{ fontSize: '0.75rem' }}>
                    Last updated: {selectedNote.updated_at ? new Date(selectedNote.updated_at).toLocaleString() : 'Just now'}
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
