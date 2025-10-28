'use client';

import { useSession, signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push('/dashboard');
    }
  }, [session, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md space-y-8">
        {/* Login with Google Button */}
        <button
          onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
          className="w-full px-6 py-3 border-2 border-gray-900 rounded-lg text-center font-medium hover:bg-gray-50 transition"
        >
          Login with Google
        </button>

        {/* Enter OpenAI API Input */}
        <div className="w-full px-6 py-3 border-2 border-gray-900 rounded-lg text-center text-gray-500">
          Enter OpenAI API
        </div>

        <p className="text-center text-sm text-gray-600 mt-8">
          Sign in with Google to access your emails and classify them using AI
        </p>
      </div>
    </div>
  );
}