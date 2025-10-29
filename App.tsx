import React, { useState, useCallback } from 'react';
import { generateThumbnail, generateDetailedPrompt } from './services/geminiService';
import { ImagePlaceholder } from './components/ImagePlaceholder';
import { Spinner } from './components/Spinner';
import { ImageEditor } from './components/ImageEditor';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || isLoading || isGeneratingPrompt) return;

    setIsLoading(true);
    setError(null);
    setImageUrl(null);
    setIsEditing(false);

    try {
      const base64Image = await generateThumbnail(prompt);
      if (base64Image) {
        setImageUrl(`data:image/jpeg;base64,${base64Image}`);
      } else {
        throw new Error('Failed to generate image. The API returned an empty result.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      console.error(errorMessage);
      setError(`Error: ${errorMessage}. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  }, [prompt, isLoading, isGeneratingPrompt]);

  const handleGeneratePrompt = useCallback(async () => {
    if (!prompt.trim() || isLoading || isGeneratingPrompt) return;
    
    setIsGeneratingPrompt(true);
    setError(null);
    try {
        const detailedPrompt = await generateDetailedPrompt(prompt);
        setPrompt(detailedPrompt);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        console.error(errorMessage);
        setError(`Error enhancing prompt: ${errorMessage}. Please try again.`);
    } finally {
        setIsGeneratingPrompt(false);
    }
  }, [prompt, isLoading, isGeneratingPrompt]);

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
  };
  
  const handleDownload = () => {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = 'thumbnail.jpeg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isAnythingLoading = isLoading || isGeneratingPrompt;

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-4xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-500">
            Dhrudip's Ai Thumbnail Generator
          </h1>
          <p className="text-gray-400 mt-2 text-lg">
            Turn your ideas into stunning visuals. Just describe it.
          </p>
        </header>

        <main className="w-full">
          {!isEditing && (
            <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-2xl shadow-blue-500/10 border border-gray-700">
              <div className="flex flex-col gap-2">
                <label htmlFor="prompt" className="text-lg font-semibold text-gray-300">
                  Describe your thumbnail
                </label>
                <textarea
                  id="prompt"
                  value={prompt}
                  onChange={handlePromptChange}
                  placeholder="e.g., A vibrant synthwave sunset over a futuristic city with a classic sports car driving into the distance."
                  className="w-full h-28 p-4 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-300 resize-none placeholder-gray-500"
                  disabled={isAnythingLoading}
                />
                <div className="flex justify-end mb-2">
                  <button
                      onClick={handleGeneratePrompt}
                      disabled={isAnythingLoading || !prompt.trim()}
                      className="flex items-center justify-center gap-2 text-sm text-green-400 hover:text-green-300 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors font-semibold"
                      aria-label="Enhance prompt with AI"
                  >
                      {isGeneratingPrompt ? (
                          <>
                              <Spinner size="sm" />
                              <span>Enhancing...</span>
                          </>
                      ) : (
                          <>
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                              <span>Enhance Prompt</span>
                          </>
                      )}
                  </button>
                </div>
                <button
                  onClick={handleGenerate}
                  disabled={isAnythingLoading || !prompt.trim()}
                  className="w-full flex items-center justify-center bg-gradient-to-r from-blue-500 to-green-600 hover:from-blue-600 hover:to-green-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-green-500"
                >
                  {isLoading ? (
                    <>
                      <Spinner className="mr-3" />
                      Generating...
                    </>
                  ) : (
                    'Generate Thumbnail'
                  )}
                </button>
              </div>
            </div>
          )}

          <div className="mt-8">
            {isEditing && imageUrl ? (
              <ImageEditor imageUrl={imageUrl} onClose={() => setIsEditing(false)} />
            ) : (
              <div className="aspect-[16/9] w-full bg-gray-800/50 border border-gray-700 rounded-2xl flex items-center justify-center overflow-hidden shadow-lg">
                {isLoading && <Spinner size="lg" />}
                {error && <div className="text-red-400 p-4 text-center">{error}</div>}
                {!isLoading && !error && imageUrl && (
                  <img
                    src={imageUrl}
                    alt="Generated thumbnail"
                    className="w-full h-full object-cover"
                  />
                )}
                {!isLoading && !error && !imageUrl && <ImagePlaceholder />}
              </div>
            )}
            
            {!isLoading && !isEditing && imageUrl && (
              <div className="mt-6 flex flex-wrap justify-center gap-4">
                <button
                  onClick={handleDownload}
                  className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-300 flex items-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                  Download
                </button>
                <button
                  onClick={handleGenerate}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-300 flex items-center gap-2"
                >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" /></svg>
                  Try Another Variation
                </button>
                 <button
                  onClick={() => setIsEditing(true)}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-300 flex items-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                  Edit Image
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
