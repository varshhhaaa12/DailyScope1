import React, { useEffect, useRef } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';

export default function QuillEditor({ value = '', onChange, placeholder = 'Write your study notes here...' }) {
  const containerRef = useRef(null);
  const quillRef = useRef(null);
  const isInternalChange = useRef(false);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear any previous editor instance elements in the container
    containerRef.current.innerHTML = '';
    const editorDiv = document.createElement('div');
    containerRef.current.appendChild(editorDiv);

    const quill = new Quill(editorDiv, {
      theme: 'snow',
      placeholder: placeholder,
      modules: {
        toolbar: [
          [{ header: [1, 2, 3, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ list: 'ordered' }, { list: 'bullet' }],
          ['blockquote', 'code-block'],
          ['link', 'clean']
        ]
      }
    });

    quillRef.current = quill;

    if (value) {
      quill.root.innerHTML = value;
    }

    quill.on('text-change', () => {
      isInternalChange.current = true;
      const html = quill.root.innerHTML;
      if (onChange) {
        onChange(html === '<p><br></p>' ? '' : html);
      }
      setTimeout(() => {
        isInternalChange.current = false;
      }, 50);
    });

    return () => {
      quillRef.current = null;
    };
  }, []);

  // Update editor content when external `value` prop changes
  useEffect(() => {
    if (quillRef.current && !isInternalChange.current) {
      if (quillRef.current.root.innerHTML !== value) {
        quillRef.current.root.innerHTML = value || '';
      }
    }
  }, [value]);

  return (
    <div className="quill-editor-wrapper">
      <div ref={containerRef} />
    </div>
  );
}
