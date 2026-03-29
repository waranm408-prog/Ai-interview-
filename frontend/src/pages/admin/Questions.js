import React, { useEffect, useState } from 'react';
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi';
import AdminSidebar from '../../components/AdminSidebar';
import { adminAPI } from '../../services/api';

const Questions = () => {
  const [questions, setQuestions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [questionType, setQuestionType] = useState('aptitude');
  const [formData, setFormData] = useState({
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    difficulty: 'medium',
    type: 'aptitude',
  });
  const [editingId, setEditingId] = useState(null);

  const fetchQuestions = async () => {
    try {
      console.log('Fetching questions...'); // Debug log
      const response = await adminAPI.getQuestions();
      console.log('Questions response:', response.data); // Debug log
      
      // Backend now returns array directly
      const questionsData = Array.isArray(response.data) ? response.data : [];
      
      if (!questionsData || questionsData.length === 0) {
        console.log('No questions found');
        setQuestions([]);
        return;
      }
      
      // Transform backend format to frontend format
      const formattedQuestions = questionsData.map(q => ({
        id: q.question_id,
        question: q.question,
        options: [
          q.option_a,
          q.option_b,
          q.option_c,
          q.option_d
        ].filter(Boolean),
        correctAnswer: q.correct_answer,
        difficulty: q.difficulty,
        type: 'aptitude'
      }));
      
      console.log('Formatted questions:', formattedQuestions); // Debug log
      setQuestions(formattedQuestions);
    } catch (error) {
      console.error('Failed to fetch questions:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('Session expired or unauthorized. Please login again as admin.');
        window.location.href = '/login';
      } else {
        alert('Failed to load questions. Please check if backend is running and you are logged in as admin.');
      }
      setQuestions([]);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [questionType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Transform to backend format
      const backendData = {
        question: formData.question,
        option_a: formData.options[0],
        option_b: formData.options[1],
        option_c: formData.options[2],
        option_d: formData.options[3],
        correct_answer: formData.correctAnswer.toLowerCase(), // 'a', 'b', 'c', or 'd'
        difficulty: formData.difficulty
      };
      
      if (editingId) {
        await adminAPI.updateQuestion(editingId, backendData);
        alert('Question updated successfully!');
      } else {
        await adminAPI.addQuestion(backendData);
        alert('Question added successfully!');
      }
      setShowModal(false);
      resetForm();
      fetchQuestions();
    } catch (error) {
      console.error('Failed to save question:', error);
      alert('Failed to save question. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await adminAPI.deleteQuestion(id);
        alert('Question deleted successfully!');
        fetchQuestions();
      } catch (error) {
        console.error('Failed to delete question:', error);
        alert('Failed to delete question. Please try again.');
      }
    }
  };

  const handleEdit = (question) => {
    console.log('Editing question:', question); // Debug log
    setFormData({
      question: question.question,
      options: question.options || ['', '', '', ''],
      correctAnswer: question.correctAnswer || '',
      difficulty: question.difficulty || 'medium',
      type: questionType,
    });
    setEditingId(question.id);
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      question: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      difficulty: 'medium',
      type: questionType,
    });
    setEditingId(null);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <div className="ml-64 flex-1 p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Questions Management</h1>
            <p className="text-gray-600">Manage aptitude and interview questions</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <FiPlus />
            <span>Add Question</span>
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex space-x-4 mb-6">
            <button
              onClick={() => setQuestionType('aptitude')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                questionType === 'aptitude'
                  ? 'bg-primary text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Aptitude Questions
            </button>
            <button
              onClick={() => setQuestionType('interview')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                questionType === 'interview'
                  ? 'bg-primary text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Interview Questions
            </button>
          </div>

          <div className="space-y-4">
            {questions.map((q, index) => (
              <div key={q.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-sm font-semibold text-gray-500">Q{index + 1}</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        q.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                        q.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {q.difficulty}
                      </span>
                    </div>
                    <p className="text-gray-800 font-medium mb-2">{q.question}</p>
                    {q.options && (
                      <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                        {q.options.map((opt, i) => (
                          <div key={i} className="flex items-center">
                            <span className="mr-2">{String.fromCharCode(65 + i)}.</span>
                            <span>{opt}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleEdit(q)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    >
                      <FiEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(q.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {editingId ? 'Edit Question' : 'Add New Question'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2 font-medium">Question</label>
                  <textarea
                    className="input-field min-h-[100px]"
                    value={formData.question}
                    onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                    required
                  />
                </div>

                {questionType === 'aptitude' && (
                  <>
                    <div>
                      <label className="block text-gray-700 mb-2 font-medium">Options</label>
                      {formData.options.map((opt, index) => (
                        <input
                          key={index}
                          type="text"
                          className="input-field mb-2"
                          placeholder={`Option ${index + 1}`}
                          value={opt}
                          onChange={(e) => {
                            const newOptions = [...formData.options];
                            newOptions[index] = e.target.value;
                            setFormData({ ...formData, options: newOptions });
                          }}
                          required
                        />
                      ))}
                    </div>

                    <div>
                      <label className="block text-gray-700 mb-2 font-medium">Correct Answer (a, b, c, or d)</label>
                      <select
                        className="input-field"
                        value={formData.correctAnswer}
                        onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                        required
                      >
                        <option value="">Select correct answer</option>
                        <option value="a">A - {formData.options[0]}</option>
                        <option value="b">B - {formData.options[1]}</option>
                        <option value="c">C - {formData.options[2]}</option>
                        <option value="d">D - {formData.options[3]}</option>
                      </select>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-gray-700 mb-2 font-medium">Difficulty</label>
                  <select
                    className="input-field"
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div className="flex space-x-4">
                  <button type="submit" className="btn-primary flex-1">
                    {editingId ? 'Update' : 'Add'} Question
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Questions;
