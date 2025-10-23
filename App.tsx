import React, { useState, useCallback } from 'react';
import { generateCode } from './services/geminiService';
import { SUPPORTED_LANGUAGES } from './constants';
import LanguageSelector from './components/LanguageSelector';
import CodeDisplay from './components/CodeDisplay';
import Loader from './components/Loader';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [language, setLanguage] = useState<string>(SUPPORTED_LANGUAGES[0].value);
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleGenerateCode = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Please enter a description for the code you want to generate.');
      return;
    }

    setIsLoading(true);
    setError('');
    setGeneratedCode('');

    try {
      const code = await generateCode(prompt, language);
      setGeneratedCode(code);
    } catch (e: unknown) {
      let friendlyMessage = 'An unexpected error occurred. Please try again later.';
      if (e instanceof Error) {
        const errorMessage = e.message.toLowerCase();
        if (errorMessage.includes('api key not valid')) {
          friendlyMessage = 'API Key Error: The provided API key is invalid or has expired. Please check your configuration.';
        } else if (errorMessage.includes('fetch') || errorMessage.includes('network')) {
          friendlyMessage = 'Network Error: Unable to connect to the AI service. Please check your internet connection.';
        } else if (errorMessage.includes('429')) {
            friendlyMessage = 'Rate Limit Exceeded: You have made too many requests in a short period. Please wait a moment and try again.';
        } else if (errorMessage.includes('500')) {
            friendlyMessage = 'Server Error: The AI service is currently unavailable. Please try again later.';
        } else {
            friendlyMessage = `An error occurred: ${e.message}`;
        }
      }
      setError(friendlyMessage);
      setGeneratedCode(''); // Ensure no stale code is shown
    } finally {
      setIsLoading(false);
    }
  }, [prompt, language]);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600 pb-2">
            AI Agent Code Creator
          </h1>
          <p className="text-gray-400 mt-2 text-lg">
            Describe what you need, and let the AI bring your code to life.
          </p>
        </header>

        <div className="bg-gray-800/50 p-6 rounded-xl shadow-2xl border border-gray-700 backdrop-blur-sm">
          <div className="space-y-6">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., a Python function to check if a string is a palindrome"
              className="w-full h-32 p-4 bg-gray-900/70 border border-gray-600 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition text-gray-200 placeholder-gray-500"
              aria-label="Code description prompt"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <LanguageSelector
                languages={SUPPORTED_LANGUAGES}
                selectedLanguage={language}
                onLanguageChange={setLanguage}
              />
              <button
                onClick={handleGenerateCode}
                disabled={isLoading}
                className="w-full flex justify-center items-center bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:from-cyan-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:saturate-50"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  </>
                ) : 'Generate Code'}
              </button>
            </div>
          </div>
        </div>
        
        <div className="mt-10">
          {isLoading && !generatedCode && <Loader />}
          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg" role="alert">
              <p className="font-bold">Error</p>
              <p>{error}</p>
            </div>
          )}
          {generatedCode && !error && (
            <div>
              <h2 className="text-2xl font-semibold mb-4 text-gray-300">Generated Code:</h2>
              <CodeDisplay code={generatedCode} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
