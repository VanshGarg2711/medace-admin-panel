import React, { useState, useEffect } from 'react';
import { Question } from '../types';
import { X } from 'lucide-react';

const topics = ["Anatomy", "Physiology", "Pharmacology", "Surgery", "Biochemistry"];
const difficulties: Array<'Easy' | 'Medium' | 'Hard'> = ["Easy", "Medium", "Hard"];
const optionsMap = ['A', 'B', 'C', 'D'] as const;

interface QuestionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (question: Omit<Question, 'id' | 'created_at'> | Question) => void;
  questionToEdit?: Question | null;
}

const QuestionFormModal: React.FC<QuestionFormModalProps> = ({ isOpen, onClose, onSave, questionToEdit }) => {
  const getInitialState = (): Question => ({
    id: questionToEdit ? questionToEdit.id : Date.now(),
    question_text: questionToEdit ? questionToEdit.question_text : '',
    options: questionToEdit ? questionToEdit.options : ['', '', '', ''],
    correct_answer: questionToEdit ? questionToEdit.correct_answer : 'A',
    topic: questionToEdit ? questionToEdit.topic : topics[0],
    difficulty: questionToEdit ? questionToEdit.difficulty : difficulties[1],
    explanation: questionToEdit ? questionToEdit.explanation : '',
    created_at: questionToEdit ? questionToEdit.created_at : new Date().toISOString().split('T')[0],
  });

  const [question, setQuestion] = useState(getInitialState);
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      const initialState = getInitialState();
      setQuestion(initialState);
      setCorrectAnswerIndex(optionsMap.indexOf(initialState.correct_answer));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionToEdit, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setQuestion(prev => ({ ...prev, [name]: value }));
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...question.options];
    newOptions[index] = value;
    setQuestion(prev => ({ ...prev, options: newOptions }));
  };
  
  const handleCorrectAnswerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCorrectAnswerIndex(parseInt(e.target.value, 10));
  };

  const handleSave = () => {
    if (!question.question_text.trim() || question.options.some(opt => !opt.trim())) {
      alert('Please fill all required fields.');
      return;
    }
    
    const questionToSave = {
      ...question,
      correct_answer: optionsMap[correctAnswerIndex],
    };

    onSave(questionToSave);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-dark-card rounded-2xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
            {questionToEdit ? 'Edit Question' : 'Add New Question'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
            <X size={24} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Question</label>
            <textarea name="question_text" value={question.question_text} onChange={handleInputChange} rows={3} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {question.options.map((option, index) => (
              <div key={index}>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Option {String.fromCharCode(65 + index)}</label>
                <input type="text" value={option} onChange={(e) => handleOptionChange(index, e.target.value)} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Correct Answer</label>
              <select value={correctAnswerIndex} onChange={handleCorrectAnswerChange} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                {question.options.map((_, index) => (
                  <option key={index} value={index}>Option {String.fromCharCode(65 + index)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Topic</label>
              <select name="topic" value={question.topic} onChange={handleInputChange} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                {topics.map(topic => <option key={topic} value={topic}>{topic}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Difficulty</label>
              <select name="difficulty" value={question.difficulty} onChange={handleInputChange} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Explanation</label>
            <textarea name="explanation" value={question.explanation} onChange={handleInputChange} rows={3} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
          </div>
        </div>
        <div className="p-6 border-t dark:border-gray-700 flex justify-end space-x-3">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark">Save</button>
        </div>
      </div>
    </div>
  );
};

export default QuestionFormModal;