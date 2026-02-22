/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  RotateCcw, 
  BookOpen, 
  Trophy,
  Filter,
  Info,
  ExternalLink,
  ArrowRight,
  Timer,
  Play,
  Sparkles,
  GraduationCap
} from 'lucide-react';
import { Difficulty, GrammarPoint, Question, UserAnswer } from './types';
import { questionBank } from './data/questions';

export default function App() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [filterDifficulty, setFilterDifficulty] = useState<Difficulty | 'All'>('All');
  const [filterGrammar, setFilterGrammar] = useState<GrammarPoint | 'All'>('All');
  const [timeLeft, setTimeLeft] = useState(10);
  const [isStarted, setIsStarted] = useState(false);

  const filteredQuestions = useMemo(() => {
    return questionBank.filter(q => {
      const matchDifficulty = filterDifficulty === 'All' || q.difficulty === filterDifficulty;
      const matchGrammar = filterGrammar === 'All' || q.grammarPoint === filterGrammar;
      return matchDifficulty && matchGrammar;
    });
  }, [filterDifficulty, filterGrammar]);

  const currentQuestion = filteredQuestions[currentQuestionIndex];
  const isFinished = currentQuestionIndex >= filteredQuestions.length && filteredQuestions.length > 0;

  const handleSubmit = useCallback(() => {
    if (!currentQuestion || isSubmitted) return;
    
    const isCorrect = selectedOptionId === currentQuestion.correctId;
    const newAnswer: UserAnswer = {
      questionId: currentQuestion.id,
      selectedId: selectedOptionId || 'none',
      isCorrect,
    };

    setAnswers(prev => [...prev, newAnswer]);
    setIsSubmitted(true);
    setShowExplanation(true);
  }, [currentQuestion, isSubmitted, selectedOptionId]);

  useEffect(() => {
    if (isFinished || isSubmitted) return;

    if (timeLeft === 0) {
      handleSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isFinished, isSubmitted, handleSubmit]);

  const handleOptionSelect = (id: string) => {
    if (isSubmitted) return;
    setSelectedOptionId(id);
  };

  const handleNext = () => {
    setCurrentQuestionIndex(prev => prev + 1);
    setSelectedOptionId(null);
    setIsSubmitted(false);
    setShowExplanation(false);
    setTimeLeft(10);
  };

  const handleReset = () => {
    setCurrentQuestionIndex(0);
    setSelectedOptionId(null);
    setIsSubmitted(false);
    setAnswers([]);
    setShowExplanation(false);
    setTimeLeft(10);
    setIsStarted(false);
  };

  const score = answers.filter(a => a.isCorrect).length;

  const getEncouragement = (score: number, total: number) => {
    const ratio = score / total;
    if (ratio === 1) return "太棒了！你是语法小达人！🌟";
    if (ratio >= 0.8) return "做得好！继续保持！💪";
    if (ratio >= 0.6) return "不错哦，再接再厉！✨";
    return "加油！多练习一定会进步的！📚";
  };

  if (filteredQuestions.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl text-center max-w-md w-full">
          <Filter className="w-16 h-16 text-indigo-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">没有找到匹配的题目</h2>
          <p className="text-slate-500 mb-6">尝试调整筛选条件，或者查看全部题目。</p>
          <button 
            onClick={() => { setFilterDifficulty('All'); setFilterGrammar('All'); }}
            className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
          >
            重置筛选
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 selection:bg-indigo-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
              <BookOpen size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">GrammarMaster</h1>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Interactive Learning</p>
            </div>
          </div>
          
          {isStarted && !isFinished && (
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-500">
                <span>进度:</span>
                <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 transition-all duration-500" 
                    style={{ width: `${((currentQuestionIndex) / filteredQuestions.length) * 100}%` }}
                  />
                </div>
                <span className="text-indigo-600">{currentQuestionIndex + 1}/{filteredQuestions.length}</span>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {!isStarted ? (
            <motion.div
              key="start-page"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="max-w-2xl mx-auto text-center py-12"
            >
              <div className="bg-white rounded-[40px] shadow-2xl border border-slate-100 p-12 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600" />
                
                <div className="mb-8 flex justify-center gap-4">
                  <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                    <GraduationCap size={32} />
                  </div>
                  <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                    <Sparkles size={32} />
                  </div>
                </div>

                <h2 className="text-4xl font-black text-slate-900 mb-4">准备好挑战了吗？</h2>
                <p className="text-lg text-slate-500 mb-10 leading-relaxed">
                  欢迎来到 GrammarMaster！这里有精选的英语语法题目，每题只有 <span className="text-rose-500 font-bold">10秒</span> 思考时间。
                  通过挑战，提升你的语法准确度！
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10 text-left">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <h4 className="font-bold text-slate-800 mb-1 flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-emerald-500" /> 即时反馈
                    </h4>
                    <p className="text-sm text-slate-500">提交后立即查看解析，掌握考点。</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <h4 className="font-bold text-slate-800 mb-1 flex items-center gap-2">
                      <Timer size={16} className="text-rose-500" /> 计时挑战
                    </h4>
                    <p className="text-sm text-slate-500">模拟真实考场压力，锻炼反应速度。</p>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <button
                    onClick={() => setIsStarted(true)}
                    className="group relative flex items-center justify-center gap-3 p-6 bg-indigo-600 text-white rounded-3xl font-black text-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 hover:shadow-indigo-200 transform hover:-translate-y-1"
                  >
                    开始练习 <Play size={28} className="fill-current" />
                  </button>
                  
                  <div className="flex items-center justify-center gap-4 pt-4">
                    <select 
                      value={filterDifficulty}
                      onChange={(e) => setFilterDifficulty(e.target.value as any)}
                      className="text-sm font-bold bg-slate-100 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="All">所有难度</option>
                      {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <select 
                      value={filterGrammar}
                      onChange={(e) => setFilterGrammar(e.target.value as any)}
                      className="text-sm font-bold bg-slate-100 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="All">所有语法点</option>
                      {Object.values(GrammarPoint).map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : !isFinished ? (
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Filters & Tags */}
              <div className="flex flex-wrap items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  currentQuestion.difficulty === Difficulty.Beginner ? 'bg-emerald-100 text-emerald-700' :
                  currentQuestion.difficulty === Difficulty.Intermediate ? 'bg-amber-100 text-amber-700' :
                  'bg-rose-100 text-rose-700'
                }`}>
                  {currentQuestion.difficulty}
                </span>
                <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold uppercase tracking-wider">
                  {currentQuestion.grammarPoint}
                </span>

                <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                  timeLeft <= 3 ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-indigo-100 text-indigo-600'
                }`}>
                  <Timer size={14} />
                  <span>{timeLeft}s</span>
                </div>
                
                <div className="ml-auto flex gap-2">
                  <select 
                    value={filterDifficulty}
                    onChange={(e) => { setFilterDifficulty(e.target.value as any); setCurrentQuestionIndex(0); }}
                    className="text-xs font-semibold bg-white border border-slate-200 rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="All">所有难度</option>
                    {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <select 
                    value={filterGrammar}
                    onChange={(e) => { setFilterGrammar(e.target.value as any); setCurrentQuestionIndex(0); }}
                    className="text-xs font-semibold bg-white border border-slate-200 rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="All">所有语法点</option>
                    {Object.values(GrammarPoint).map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>

              {/* Question Card */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 md:p-12">
                <div className="text-2xl md:text-3xl font-medium leading-relaxed text-slate-800 mb-12">
                  {currentQuestion.sentence.split('______').map((part, i, arr) => (
                    <React.Fragment key={i}>
                      {part}
                      {i < arr.length - 1 && (
                        <span className={`inline-flex items-center justify-center min-w-[120px] px-4 py-1 mx-2 border-b-4 transition-all duration-300 ${
                          isSubmitted 
                            ? (selectedOptionId === currentQuestion.correctId ? 'border-emerald-500 text-emerald-600 bg-emerald-50' : 'border-rose-500 text-rose-600 bg-rose-50')
                            : (selectedOptionId ? 'border-indigo-500 text-indigo-600 bg-indigo-50' : 'border-slate-300 text-slate-400')
                        }`}>
                          {selectedOptionId 
                            ? currentQuestion.options.find(o => o.id === selectedOptionId)?.text 
                            : '____'}
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>

                {/* Options */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentQuestion.options.map((option) => {
                    const isSelected = selectedOptionId === option.id;
                    const isCorrect = option.id === currentQuestion.correctId;
                    
                    let buttonClass = "flex items-center justify-between p-5 rounded-2xl border-2 text-lg font-semibold transition-all duration-200 ";
                    
                    if (isSubmitted) {
                      if (isCorrect) {
                        buttonClass += "bg-emerald-50 border-emerald-500 text-emerald-700";
                      } else if (isSelected) {
                        buttonClass += "bg-rose-50 border-rose-500 text-rose-700";
                      } else {
                        buttonClass += "bg-white border-slate-100 text-slate-400 opacity-50";
                      }
                    } else {
                      buttonClass += isSelected 
                        ? "bg-indigo-50 border-indigo-500 text-indigo-700 shadow-md transform -translate-y-1" 
                        : "bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-slate-50";
                    }

                    return (
                      <button
                        key={option.id}
                        disabled={isSubmitted}
                        onClick={() => handleOptionSelect(option.id)}
                        className={buttonClass}
                      >
                        <span>{option.text}</span>
                        {isSubmitted && isCorrect && <CheckCircle2 className="text-emerald-500" />}
                        {isSubmitted && isSelected && !isCorrect && <XCircle className="text-rose-500" />}
                      </button>
                    );
                  })}
                </div>

                {/* Action Button */}
                <div className="mt-12 flex justify-center">
                  {!isSubmitted ? (
                    <button
                      disabled={!selectedOptionId}
                      onClick={handleSubmit}
                      className={`px-10 py-4 rounded-2xl font-bold text-lg shadow-lg transition-all duration-300 flex items-center gap-2 ${
                        selectedOptionId 
                          ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200 transform hover:-translate-y-1' 
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      提交答案 <ArrowRight size={20} />
                    </button>
                  ) : (
                    <button
                      onClick={handleNext}
                      className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg shadow-lg hover:bg-slate-800 transition-all duration-300 flex items-center gap-2 transform hover:-translate-y-1"
                    >
                      {currentQuestionIndex === filteredQuestions.length - 1 ? '查看结果' : '下一题'} <ChevronRight size={20} />
                    </button>
                  )}
                </div>
              </div>

              {/* Explanation Card */}
              <AnimatePresence>
                {showExplanation && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
                          <Info size={24} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800">详解卡片</h3>
                      </div>
                      
                      <div className="space-y-6">
                        <section>
                          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">语法规则</h4>
                          <p className="text-slate-700 text-lg leading-relaxed">{currentQuestion.explanation.rule}</p>
                        </section>
                        
                        <section className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">经典例句</h4>
                          <p className="text-indigo-700 font-medium italic text-lg">"{currentQuestion.explanation.example}"</p>
                        </section>

                        <section>
                          <h4 className="text-sm font-bold text-rose-400 uppercase tracking-widest mb-2">常见错误辨析</h4>
                          <p className="text-slate-600">{currentQuestion.explanation.commonMistake}</p>
                        </section>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                          <a 
                            href="#" 
                            className="text-indigo-600 font-semibold flex items-center gap-1 hover:underline"
                            onClick={(e) => e.preventDefault()}
                          >
                            相关语法复习链接 <ExternalLink size={14} />
                          </a>
                          <span className="text-slate-400 text-sm italic">提示：点击选项可即时填充</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            /* Results Screen */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-2xl mx-auto text-center py-12"
            >
              <div className="bg-white rounded-[40px] shadow-2xl border border-slate-100 p-12 relative overflow-hidden">
                {/* Decorative background */}
                <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600" />
                
                <div className="mb-8 inline-flex items-center justify-center w-24 h-24 bg-indigo-50 rounded-full text-indigo-600">
                  <Trophy size={48} />
                </div>
                
                <h2 className="text-4xl font-black text-slate-900 mb-4">练习完成！</h2>
                <p className="text-xl text-slate-500 mb-8">{getEncouragement(score, filteredQuestions.length)}</p>
                
                <div className="flex justify-center gap-8 mb-12">
                  <div className="text-center">
                    <div className="text-5xl font-black text-indigo-600 mb-1">{score}</div>
                    <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">正确题数</div>
                  </div>
                  <div className="w-px h-16 bg-slate-100" />
                  <div className="text-center">
                    <div className="text-5xl font-black text-indigo-500 mb-1">
                      {Math.round((score / filteredQuestions.length) * 100)}%
                    </div>
                    <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">正确率</div>
                  </div>
                  <div className="w-px h-16 bg-slate-100" />
                  <div className="text-center">
                    <div className="text-5xl font-black text-slate-300 mb-1">{filteredQuestions.length}</div>
                    <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">总题数</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={handleReset}
                    className="flex items-center justify-center gap-2 p-5 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-lg hover:shadow-slate-200"
                  >
                    <RotateCcw size={20} /> 重新开始
                  </button>
                  <button
                    onClick={() => { setFilterDifficulty('All'); setFilterGrammar('All'); handleReset(); }}
                    className="flex items-center justify-center gap-2 p-5 bg-white border-2 border-slate-200 text-slate-600 rounded-2xl font-bold text-lg hover:border-indigo-300 hover:text-indigo-600 transition-all"
                  >
                    <Filter size={20} /> 练习其他
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer / Tips */}
      <footer className="max-w-4xl mx-auto px-4 py-12 text-center text-slate-400 text-sm">
        <p>© 2026 GrammarMaster · 助力英语语法进阶</p>
        <div className="mt-4 flex justify-center gap-6">
          <span className="flex items-center gap-1"><CheckCircle2 size={14} /> 即时反馈</span>
          <span className="flex items-center gap-1"><BookOpen size={14} /> 深度解析</span>
          <span className="flex items-center gap-1"><Trophy size={14} /> 趣味激励</span>
        </div>
      </footer>
    </div>
  );
}
