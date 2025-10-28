import React, { useState, useCallback } from 'react';
import { generateThumbnail } from './services/geminiService';
import { ImagePlaceholder } from './components/ImagePlaceholder';
import { Spinner } from './components/Spinner';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setImageUrl(null);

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
  }, [prompt, isLoading]);

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
  };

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
          <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-2xl shadow-blue-500/10 border border-gray-700">
            <div className="flex flex-col gap-4">
              <label htmlFor="prompt" className="text-lg font-semibold text-gray-300">
                Describe your thumbnail
              </label>
              <textarea
                id="prompt"
                value={prompt}
                onChange={handlePromptChange}
                placeholder="e.g., A vibrant synthwave sunset over a futuristic city with a classic sports car driving into the distance."
                className="w-full h-28 p-4 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-300 resize-none placeholder-gray-500"
                disabled={isLoading}
              />
              <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt.trim()}
                className="w-full flex items-center justify-center bg-gradient-to-r from-blue-500 to-green-600 hover:from-blue-600 hover:to-green-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-green-500"
              >
                {isLoading ? (
                  <>
                    <Spinner />
                    Generating...
                  </>
                ) : (
                  'Generate Thumbnail'
                )}
              </button>
            </div>
          </div>

          <div className="mt-8">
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
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;