// ============================================
// Teacher Rating App - React Application
// ============================================

const { useState, useEffect, useCallback } = React;

// Tier configuration
const TIERS = {
    S: { name: 'Ostora', score: 5, color: 'tier-s' },
    A: { name: 'Floso 7lal', score: 4, color: 'tier-a' },
    B: { name: 'Mzyan', score: 3, color: 'tier-b' },
    C: { name: '5ari', score: 2, color: 'tier-c' },
    D: { name: 'Ghir kyt5ls', score: 1, color: 'tier-d' }
};

// ============================================
// Utility Functions
// ============================================

const generateId = () => Math.random().toString(36).substr(2, 9);

const calculateOverallScore = (personalityTier, teachingTier) => {
    const personalityScore = TIERS[personalityTier]?.score || 0;
    const teachingScore = TIERS[teachingTier]?.score || 0;
    return ((personalityScore + teachingScore) / 2).toFixed(1);
};

const getHighestTier = (score) => {
    if (score >= 4.5) return 'S';
    if (score >= 3.5) return 'A';
    if (score >= 2.5) return 'B';
    if (score >= 1.5) return 'C';
    return 'D';
};

// ============================================
// Local Storage Hook
// ============================================

const useLocalStorage = (key, initialValue) => {
    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return initialValue;
        }
    });

    const setValue = useCallback((value) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
        } catch (error) {
            console.error('Error writing to localStorage:', error);
        }
    }, [key, storedValue]);

    return [storedValue, setValue];
};

// ============================================
// Components
// ============================================

// Tier Badge Component
const TierBadge = ({ tier, size = 'normal' }) => {
    const sizeClass = size === 'small' ? 'tier-badge-small' : '';
    return (
        <span className={`tier-badge ${TIERS[tier].color} ${sizeClass}`}>
            {tier}
        </span>
    );
};

// Tier Selector Component
const TierSelector = ({ label, selectedTier, onSelect }) => {
    return (
        <div className="form-group">
            <label className="form-label">{label}</label>
            <div className="tier-selector">
                {Object.keys(TIERS).map(tier => (
                    <div
                        key={tier}
                        className={`tier-option ${selectedTier === tier ? 'selected' : ''}`}
                        onClick={() => onSelect(tier)}
                    >
                        <TierBadge tier={tier} />
                        <span className="tier-name">{TIERS[tier].name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Teacher Card Component
const TeacherCard = ({ teacher, onEdit, onDelete }) => {
    const overallScore = calculateOverallScore(teacher.personalityTier, teacher.teachingTier);
    const overallTier = getHighestTier(parseFloat(overallScore));

    return (
        <div
            className="teacher-card fade-in"
            style={{ '--card-accent': `var(--${TIERS[overallTier].color.replace('tier-', 'tier-')}-glow)` }}
        >
            <div className="teacher-header">
                <div className="teacher-info">
                    <h3>{teacher.name}</h3>
                    <span className="teacher-subject">{teacher.subject}</span>
                </div>
                <div className="teacher-score">{overallScore}</div>
            </div>

            <div className="ratings-row">
                <div className="rating-item">
                    <div className="rating-label">Personality</div>
                    <TierBadge tier={teacher.personalityTier} />
                </div>
                <div className="rating-item">
                    <div className="rating-label">Teaching</div>
                    <TierBadge tier={teacher.teachingTier} />
                </div>
            </div>

            {teacher.comment && (
                <div className="teacher-comment">
                    "{teacher.comment}"
                </div>
            )}

            <div className="card-actions">
                <button className="btn btn-secondary" onClick={() => onEdit(teacher)}>
                    ✏️ Edit
                </button>
                <button className="btn btn-danger" onClick={() => onDelete(teacher.id)}>
                    🗑️ Delete
                </button>
            </div>
        </div>
    );
};

// Add/Edit Teacher Form Component
const TeacherForm = ({ teacher, onSave, onCancel }) => {
    const [name, setName] = useState(teacher?.name || '');
    const [subject, setSubject] = useState(teacher?.subject || '');
    const [personalityTier, setPersonalityTier] = useState(teacher?.personalityTier || 'B');
    const [teachingTier, setTeachingTier] = useState(teacher?.teachingTier || 'B');
    const [comment, setComment] = useState(teacher?.comment || '');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim() || !subject.trim()) return;

        onSave({
            id: teacher?.id || generateId(),
            name: name.trim(),
            subject: subject.trim(),
            personalityTier,
            teachingTier,
            comment: comment.trim(),
            createdAt: teacher?.createdAt || new Date().toISOString()
        });
    };

    return (
        <div className="form-container fade-in">
            <h2 className="form-title">{teacher ? '✏️ Edit Teacher' : '➕ Add New Teacher'}</h2>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label">Teacher Name *</label>
                    <input
                        type="text"
                        className="form-input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter teacher name"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Subject *</label>
                    <input
                        type="text"
                        className="form-input"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Enter subject (e.g., Mathematics)"
                        required
                    />
                </div>

                <TierSelector
                    label="Personality Rating"
                    selectedTier={personalityTier}
                    onSelect={setPersonalityTier}
                />

                <TierSelector
                    label="Teaching Rating"
                    selectedTier={teachingTier}
                    onSelect={setTeachingTier}
                />

                <div className="form-group">
                    <label className="form-label">Comment (Optional)</label>
                    <textarea
                        className="form-input form-textarea"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your thoughts about this teacher..."
                    />
                </div>

                <div className="card-actions" style={{ justifyContent: 'center', marginTop: '1.5rem' }}>
                    {onCancel && (
                        <button type="button" className="btn btn-secondary btn-large" onClick={onCancel}>
                            Cancel
                        </button>
                    )}
                    <button type="submit" className="btn btn-primary btn-large">
                        {teacher ? 'Save Changes' : 'Add Teacher'}
                    </button>
                </div>
            </form>
        </div>
    );
};

// Leaderboard Component
const Leaderboard = ({ teachers }) => {
    const sortedTeachers = [...teachers].sort((a, b) => {
        const scoreA = parseFloat(calculateOverallScore(a.personalityTier, a.teachingTier));
        const scoreB = parseFloat(calculateOverallScore(b.personalityTier, b.teachingTier));
        return scoreB - scoreA;
    });

    if (teachers.length === 0) {
        return (
            <div className="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 15l-2-5h4l-2 5z M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z" />
                </svg>
                <h3>No Teachers Yet</h3>
                <p>Add some teachers to see the leaderboard!</p>
            </div>
        );
    }

    return (
        <div className="leaderboard fade-in">
            <div className="leaderboard-header">
                <div>Rank</div>
                <div>Teacher</div>
                <div style={{ textAlign: 'center' }}>Personality</div>
                <div style={{ textAlign: 'center' }}>Teaching</div>
                <div style={{ textAlign: 'center' }}>Score</div>
            </div>

            {sortedTeachers.map((teacher, index) => {
                const score = calculateOverallScore(teacher.personalityTier, teacher.teachingTier);
                const rankClass = index < 3 ? `rank-${index + 1}` : '';

                return (
                    <div key={teacher.id} className="leaderboard-row">
                        <div className={`rank ${rankClass}`}>
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                        </div>
                        <div className="teacher-name-cell">
                            <span>{teacher.name}</span>
                            <span className="subject">{teacher.subject}</span>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <TierBadge tier={teacher.personalityTier} />
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <TierBadge tier={teacher.teachingTier} />
                        </div>
                        <div className="score-cell">{score}</div>
                    </div>
                );
            })}
        </div>
    );
};

// Empty State Component
const EmptyState = ({ onAdd }) => (
    <div className="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />
        </svg>
        <h3>No Teachers Added</h3>
        <p>Start by adding your first teacher to rate!</p>
        <button className="btn btn-primary btn-large" onClick={onAdd} style={{ marginTop: '1rem' }}>
            ➕ Add Your First Teacher
        </button>
    </div>
);

// Edit Modal Component
const EditModal = ({ teacher, onSave, onClose }) => {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Edit Teacher</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>
                <TeacherForm teacher={teacher} onSave={onSave} onCancel={onClose} />
            </div>
        </div>
    );
};

// Main App Component
const App = () => {
    const [teachers, setTeachers] = useLocalStorage('teachers', []);
    const [activeTab, setActiveTab] = useState('teachers');
    const [editingTeacher, setEditingTeacher] = useState(null);

    const handleAddTeacher = (teacher) => {
        setTeachers(prev => [...prev, teacher]);
        setActiveTab('teachers');
    };

    const handleUpdateTeacher = (updatedTeacher) => {
        setTeachers(prev =>
            prev.map(t => t.id === updatedTeacher.id ? updatedTeacher : t)
        );
        setEditingTeacher(null);
    };

    const handleDeleteTeacher = (id) => {
        if (window.confirm('Are you sure you want to delete this teacher?')) {
            setTeachers(prev => prev.filter(t => t.id !== id));
        }
    };

    return (
        <div>
            <header className="header">
                <h1>🎓 Teacher Tier List</h1>
                <p>Rate your teachers and see who ranks the highest!</p>
            </header>

            <nav className="nav-tabs">
                <button
                    className={`nav-tab ${activeTab === 'teachers' ? 'active' : ''}`}
                    onClick={() => setActiveTab('teachers')}
                >
                    👨‍🏫 Teachers
                </button>
                <button
                    className={`nav-tab ${activeTab === 'add' ? 'active' : ''}`}
                    onClick={() => setActiveTab('add')}
                >
                    ➕ Add Teacher
                </button>
                <button
                    className={`nav-tab ${activeTab === 'leaderboard' ? 'active' : ''}`}
                    onClick={() => setActiveTab('leaderboard')}
                >
                    🏆 Leaderboard
                </button>
            </nav>

            <main>
                {activeTab === 'teachers' && (
                    teachers.length === 0 ? (
                        <EmptyState onAdd={() => setActiveTab('add')} />
                    ) : (
                        <div className="teachers-grid">
                            {teachers.map(teacher => (
                                <TeacherCard
                                    key={teacher.id}
                                    teacher={teacher}
                                    onEdit={setEditingTeacher}
                                    onDelete={handleDeleteTeacher}
                                />
                            ))}
                        </div>
                    )
                )}

                {activeTab === 'add' && (
                    <TeacherForm onSave={handleAddTeacher} />
                )}

                {activeTab === 'leaderboard' && (
                    <Leaderboard teachers={teachers} />
                )}
            </main>

            {editingTeacher && (
                <EditModal
                    teacher={editingTeacher}
                    onSave={handleUpdateTeacher}
                    onClose={() => setEditingTeacher(null)}
                />
            )}
        </div>
    );
};

// Render the app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
