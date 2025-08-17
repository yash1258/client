import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => {
    const fetchNotes = async () => {
      const res = await axios.get('/api/notes', {
        headers: {
          'x-auth-token': localStorage.getItem('token')
        }
      });
      setNotes(res.data);
    };

    fetchNotes();
  }, []);

  const onFileChange = e => {
    setFile(e.target.files[0]);
  };

  const onSubmit = async e => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', title);
    formData.append('file', file);

    try {
      const res = await axios.post('/api/notes', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'x-auth-token': localStorage.getItem('token')
        }
      });
      setNotes([res.data, ...notes]);
      setTitle('');
      setFile(null);
    } catch (err) {
      console.error(err.response.data);
    }
  };

  const deleteNote = async id => {
    try {
      await axios.delete(`/api/notes/${id}`, {
        headers: {
          'x-auth-token': localStorage.getItem('token')
        }
      });
      setNotes(notes.filter(note => note._id !== id));
    } catch (err) {
      console.error(err.response.data);
    }
  };

  return (
    <div className="notes-container">
      <div className="notes-header">
        <h1>My Notes</h1>
        <p>Upload and manage your study materials</p>
      </div>
      <div className="notes-form-container">
        <form onSubmit={onSubmit} className="notes-form">
          <input
            type="text"
            placeholder="Note Title"
            name="title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            className="form-input"
          />
          <input
            type="file"
            name="file"
            onChange={onFileChange}
            required
            className="file-input"
          />
          <input type="submit" value="Upload Note" className="btn btn-primary" />
        </form>
      </div>
      <div className="notes-grid">
        {notes.map(note => (
          <div key={note._id} className="note-card">
            <a href={`http://localhost:5000/${note.filePath}`} target="_blank" rel="noopener noreferrer">
              <div className="note-card-content">
                <h3>{note.title}</h3>
                <p>{new Date(note.createdAt).toLocaleDateString()}</p>
              </div>
            </a>
            <button onClick={() => deleteNote(note._id)} className="btn btn-danger">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Notes;
