import React, { useState } from 'react';
import Layout from '../components/Layout';
import { Activity, AlertCircle, Heart, Brain, TrendingUp, Shield } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const SymptomChecker = () => {
  const [symptoms, setSymptoms] = useState([]);
  const [currentSymptom, setCurrentSymptom] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('symptom');

  const commonSymptoms = [
    'Fever', 'Cough', 'Headache', 'Fatigue', 'Nausea',
    'Shortness of breath', 'Chest pain', 'Dizziness', 'Sore throat',
    'Muscle pain', 'Loss of taste', 'Runny nose', 'Vomiting'
  ];

  const addSymptom = () => {
    if (currentSymptom && !symptoms.includes(currentSymptom)) {
      setSymptoms([...symptoms, currentSymptom]);
      setCurrentSymptom('');
    }
  };

  const removeSymptom = (symptom) => {
    setSymptoms(symptoms.filter(s => s !== symptom));
  };

  const analyzeSymptoms = async () => {
    if (symptoms.length === 0) {
      toast.error('Please add at least one symptom');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/symptoms/analyze', {
        symptoms,
        age: parseInt(age),
        gender,
        medicalHistory
      });
      setAnalysis(response.data);
      toast.success('Analysis complete');
    } catch (error) {
      toast.error('Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const analyzeHealthRisk = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/symptoms/health-risk', {
        age: parseInt(age),
        weight: 70,
        height: 170,
        bloodPressure: '120/80',
        diabetesHistory: medicalHistory.includes('diabetes'),
        heartHistory: medicalHistory.includes('heart'),
        smoking: 'none',
        exercise: 'moderate'
      });
      setAnalysis(response.data);
      toast.success('Health risk analysis complete');
    } catch (error) {
      toast.error('Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-green-600 bg-green-100';
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">AI Symptom Checker</h1>
          <p className="text-purple-100">Get instant insights about your health concerns</p>
          <div className="mt-4 flex gap-2">
            <div className="bg-white/20 rounded-lg px-3 py-1 text-sm">
              💡 AI-Powered Analysis
            </div>
            <div className="bg-white/20 rounded-lg px-3 py-1 text-sm">
              🔒 Privacy Protected
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 border-b border-secondary-200 dark:border-secondary-700">
          <button
            onClick={() => setActiveTab('symptom')}
            className={`px-4 py-2 font-medium transition-colors ${activeTab === 'symptom' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-secondary-600 hover:text-secondary-900'}`}
          >
            <Activity className="h-5 w-5 inline mr-2" />
            Symptom Checker
          </button>
          <button
            onClick={() => setActiveTab('risk')}
            className={`px-4 py-2 font-medium transition-colors ${activeTab === 'risk' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-secondary-600 hover:text-secondary-900'}`}
          >
            <TrendingUp className="h-5 w-5 inline mr-2" />
            Health Risk Analysis
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-4 text-secondary-900 dark:text-white">
              {activeTab === 'symptom' ? 'Describe Your Symptoms' : 'Health Information'}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-secondary-700 dark:text-secondary-300">
                  Age
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                  placeholder="Enter your age"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-secondary-700 dark:text-secondary-300">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-secondary-700 dark:text-secondary-300">
                  Medical History
                </label>
                <textarea
                  value={medicalHistory}
                  onChange={(e) => setMedicalHistory(e.target.value)}
                  className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
 rows="3"
                  placeholder="List any existing conditions, allergies, or medications"
                />
              </div>

              {activeTab === 'symptom' && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-secondary-700 dark:text-secondary-300">
                      Add Symptoms
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={currentSymptom}
                        onChange={(e) => setCurrentSymptom(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addSymptom()}
                        className="flex-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                        placeholder="Type a symptom"
                      />
                      <button
                        onClick={addSymptom}
                        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-secondary-700 dark:text-secondary-300">
                      Common Symptoms
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {commonSymptoms.map((symptom) => (
                        <button
                          key={symptom}
                          onClick={() => !symptoms.includes(symptom) && setSymptoms([...symptoms, symptom])}
                          className="px-3 py-1 bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-300 rounded-full text-sm hover:bg-secondary-200"
                        >
                          {symptom}
                        </button>
                      ))}
                    </div>
                  </div>

                  {symptoms.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium mb-2 text-secondary-700 dark:text-secondary-300">
                        Selected Symptoms
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {symptoms.map((symptom) => (
                          <span
                            key={symptom}
                            className="px-3 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full text-sm flex items-center gap-2"
                          >
                            {symptom}
                            <button
                              onClick={() => removeSymptom(symptom)}
                              className="hover:text-red-600"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              <button
                onClick={activeTab === 'symptom' ? analyzeSymptoms : analyzeHealthRisk}
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 disabled:opacity-50"
              >
                {loading ? 'Analyzing...' : activeTab === 'symptom' ? 'Analyze Symptoms' : 'Calculate Risk Score'}
              </button>
            </div>
          </div>

          {/* Results Section */}
          {analysis && (
            <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6 animate-slide-up">
              <h2 className="text-xl font-bold mb-4 text-secondary-900 dark:text-white">Analysis Results</h2>

              {activeTab === 'symptom' ? (
                <>
                  <div className="mb-6">
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getSeverityColor(analysis.severity)}`}>
                      <AlertCircle className="h-4 w-4 mr-1" />
                      Severity: {analysis.severity.toUpperCase()}
                    </div>
                  </div>

                  <div className="mb-6">
                    <h3 className="font-semibold mb-2 text-secondary-900 dark:text-white">Possible Conditions</h3>
                    <div className="flex flex-wrap gap-2">
                      {analysis.possibleConditions.map((condition) => (
                        <span key={condition} className="px-3 py-1 bg-secondary-100 dark:bg-secondary-700 rounded-full text-sm">
                          {condition}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mb-6">
                    <h3 className="font-semibold mb-2 text-secondary-900 dark:text-white">Risk Score</h3>
                    <div className="relative pt-1">
                      <div className="flex mb-2 items-center justify-between">
                        <div>
                          <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-primary-600 bg-primary-200">
                            Risk Level
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-semibold inline-block text-primary-600">
                            {analysis.riskScore.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-primary-200">
                        <div
                          style={{ width: `${analysis.riskScore}%` }}
                          className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-primary-500"
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h3 className="font-semibold mb-2 text-secondary-900 dark:text-white">Recommendations</h3>
                    <p className="text-secondary-700 dark:text-secondary-300">{analysis.advice}</p>
                  </div>

                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                    <p className="text-sm text-yellow-800 dark:text-yellow-200">
                      ⚠️ {analysis.disclaimer}
                    </p>
                  </div>

                  {analysis.recommendedAction === 'emergency' && (
                    <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                      <p className="text-red-800 dark:text-red-200 font-semibold">
                        🚨 Immediate medical attention recommended. Please visit emergency room or call emergency services.
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="mb-6">
                    <div className="text-center">
                      <div className="text-6xl font-bold mb-2">{analysis.riskScore.toFixed(0)}%</div>
                      <div className={`text-lg font-semibold ${analysis.riskLevel === 'High' ? 'text-red-600' : analysis.riskLevel === 'Moderate' ? 'text-yellow-600' : 'text-green-600'}`}>
                        {analysis.riskLevel} Risk
                      </div>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h3 className="font-semibold mb-2 text-secondary-900 dark:text-white">BMI</h3>
                    <p className="text-2xl font-bold text-primary-600">{analysis.bmi}</p>
                  </div>

                  <div className="mb-6">
                    <h3 className="font-semibold mb-2 text-secondary-900 dark:text-white">Recommendations</h3>
                    <ul className="list-disc list-inside space-y-1">
                      {analysis.recommendations.map((rec, idx) => (
                        <li key={idx} className="text-secondary-700 dark:text-secondary-300">{rec}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2 text-secondary-900 dark:text-white">Preventive Measures</h3>
                    <ul className="list-disc list-inside space-y-1">
                      {analysis.preventiveMeasures.map((measure, idx) => (
                        <li key={idx} className="text-secondary-700 dark:text-secondary-300">{measure}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Info Section */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6">
          <div className="flex items-start space-x-3">
            <Shield className="h-6 w-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Important Note</h3>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                This AI symptom checker is for informational purposes only and is not a substitute for professional medical advice. 
                Always consult with a qualified healthcare provider for proper diagnosis and treatment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SymptomChecker;