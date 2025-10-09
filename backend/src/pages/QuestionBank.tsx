import React, { useState, useEffect, useCallback } from 'react';
import Card from '../components/Card';
import { Question } from '../types';
import { Search, Plus, Pencil, Trash2, X } from 'lucide-react';
import QuestionFormModal from '../components/QuestionFormModal';
import api from '../api';
import { useDebounce } from '../hooks/useDebounce';

const difficulties: Array<'Easy' | 'Medium' | 'Hard'> = ["Easy", "Medium", "Hard"];

// Backend question format
interface ApiQuestion {
  id: number;
  question_text: string;
  topic: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  explanation: string;
  created_at: string;
}

// Function to transform API data to frontend format
const transformApiToFrontend = (apiQuestion: ApiQuestion): Question => {
  return {
    ...apiQuestion,
    options: [apiQuestion.option_a, apiQuestion.option_b, apiQuestion.option_c, apiQuestion.option_d],
  };
};

// Function to transform frontend data to API format
const transformFrontendToApi = (frontendQuestion: Omit<Question, 'id' | 'created_at'> | Question) => {
  const { options, ...rest } = frontendQuestion;
  return {
    ...rest,
    option_a: options[0],
    option_b: options[1],
    option_c: options[2],
    option_d: options[3],
  };
};

const QuestionBank: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [questionToEdit, setQuestionToEdit] = useState<Question | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const [selectedQuestions, setSelectedQuestions] = useState<number[]>([]);
  const [selectedBulkDifficulty, setSelectedBulkDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [loading, setLoading] = useState(true);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get<ApiQuestion[]>('/questions', {
        params: { search: debouncedSearchTerm || undefined }
      });
      setQuestions(response.data.map(transformApiToFrontend));
    } catch (error) {
      console.error("Failed to fetch questions:", error);
      showNotification('Failed to fetch questions.', 'error');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearchTerm]);
  
  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };
  
  const handleAddQuestion = () => {
    setQuestionToEdit(null);
    setIsModalOpen(true);
  };

  const handleEditQuestion = (question: Question) => {
    setQuestionToEdit(question);
    setIsModalOpen(true);
  };

  const handleDeleteQuestion = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await api.delete(`/questions/${id}`);
        showNotification('Question deleted successfully.', 'success');
        fetchQuestions();
      } catch (error) {
        showNotification('Failed to delete question.', 'error');
      }
    }
  };

  const handleSaveQuestion = async (questionData: Omit<Question, 'id' | 'created_at'> | Question) => {
    try {
      const apiPayload = transformFrontendToApi(questionData);
      if ('id' in questionData) {
        // Editing question
        await api.put(`/questions/${questionData.id}`, apiPayload);
        showNotification('Question updated successfully.', 'success');
      } else {
        // Adding new question
        await api.post('/questions', apiPayload);
        showNotification('Question added successfully.', 'success');
      }
      fetchQuestions();
    } catch (error) {
      showNotification('Failed to save question.', 'error');
    }
  };
  
  const handleSelectOne = (id: number) => {
    setSelectedQuestions(prev => 
      prev.includes(id) 
        ? prev.filter(selectedId => selectedId !== id) 
        : [...prev, id]
    );
  };
  
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedQuestions(questions.map(q => q.id));
    } else {
      setSelectedQuestions([]);
    }
  };

  const handleDeleteSelected = async () => {
    if (window.confirm(`Are you sure you want to delete ${selectedQuestions.length} selected questions?`)) {
      try {
        await api.post('/questions/bulk-delete', { question_ids: selectedQuestions });
        showNotification(`${selectedQuestions.length} questions deleted successfully.`, 'success');
        setSelectedQuestions([]);
        fetchQuestions();
      } catch (error) {
        showNotification('Failed to delete selected questions.', 'error');
      }
    }
  };

  const handleChangeDifficultyForSelected = async () => {
     try {
        await api.post('/questions/bulk-difficulty', { 
            question_ids: selectedQuestions,
            difficulty: selectedBulkDifficulty
        });
        showNotification(`Difficulty changed for ${selectedQuestions.length} questions.`, 'success');
        setSelectedQuestions([]);
        fetchQuestions();
      } catch (error) {
        showNotification('Failed to change difficulty.', 'error');
      }
  };

  useEffect(() => {
    const headerCheckbox = document.getElementById('select-all-checkbox') as HTMLInputElement;
    if (headerCheckbox) {
      headerCheckbox.indeterminate = selectedQuestions.length > 0 && selectedQuestions.length < questions.length;
    }
  }, [selectedQuestions, questions.length]);

  return (
    <>
      <Card>
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          {selectedQuestions.length > 0 ? (
            <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 p-3 bg-blue-50 dark:bg-gray-800 rounded-lg">
              <span className="font-semibold text-blue-800 dark:text-blue-200">{selectedQuestions.length} selected</span>
              <div className="flex items-center gap-2 flex-wrap justify-center">
                <select 
                  value={selectedBulkDifficulty}
                  onChange={(e) => setSelectedBulkDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')}
                  className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <button 
                  onClick={handleChangeDifficultyForSelected}
                  className="px-3 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600">Apply Difficulty</button>
                <button onClick={handleDeleteSelected} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full"><Trash2 size={18} /></button>
                <button onClick={() => setSelectedQuestions([])} className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"><X size={20} /></button>
              </div>
            </div>
          ) : (
            <>
              <div className="relative w-full md:w-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="text" 
                  placeholder="Search questions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border rounded-lg w-full md:w-80 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>
              <button 
                onClick={handleAddQuestion}
                className="w-full md:w-auto flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
              >
                <Plus size={20} className="mr-2" />
                New
              </button>
            </>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="p-4 w-4">
                  <input 
                    type="checkbox"
                    id="select-all-checkbox"
                    className="rounded dark:bg-gray-900 border-gray-300 dark:border-gray-600 text-primary focus:ring-primary-dark"
                    onChange={handleSelectAll}
                    checked={questions.length > 0 && selectedQuestions.length === questions.length}
                  />
                </th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Question</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Topic</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Difficulty</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Created At</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody className="dark:text-gray-200">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12">Loading questions...</td></tr>
              ) : questions.map(q => (
                <tr key={q.id} className={`border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 ${selectedQuestions.includes(q.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}>
                  <td className="p-4">
                    <input 
                      type="checkbox"
                      className="rounded dark:bg-gray-900 border-gray-300 dark:border-gray-600 text-primary focus:ring-primary-dark"
                      checked={selectedQuestions.includes(q.id)}
                      onChange={() => handleSelectOne(q.id)}
                    />
                  </td>
                  <td className="p-4 max-w-sm truncate">{q.question_text}</td>
                  <td className="p-4">{q.topic}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      q.difficulty === 'Easy' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200' :
                      q.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200' :
                      'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200'
                    }`}>
                      {q.difficulty}
                    </span>
                  </td>
                  <td className="p-4">{new Date(q.created_at).toLocaleDateString()}</td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <button onClick={() => handleEditQuestion(q)} className="p-2 text-gray-500 hover:text-blue-500"><Pencil size={18} /></button>
                      <button onClick={() => handleDeleteQuestion(q.id)} className="p-2 text-gray-500 hover:text-red-500"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && questions.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p>No questions found.</p>
            </div>
          )}
        </div>
      </Card>
      <QuestionFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveQuestion}
        questionToEdit={questionToEdit}
      />
      {notification && (
        <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg text-white shadow-lg ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {notification.message}
        </div>
      )}
    </>
  );
};

export default QuestionBank;