'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { supabaseBrowser } from '@/lib/auth/supabase-browser';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  async function signIn() {
    setLoading(true);
    const { error } = await supabaseBrowser.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/chat/new`
      }
    });
    setLoading(false);
    if (error) toast.error(error.message);
    else toast.success('Magic link sent to email');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/20 p-4">
      <Card className="w-full max-w-md">
        <CardContent className="space-y-4">
          <div>
            <h1 className="text-2xl font-semibold">Вход</h1>
            <p className="text-sm text-muted-foreground">Безлимитные диалоги и сохранённая история.</p>
          </div>
          <Input placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button className="w-full" onClick={signIn} disabled={loading || !email}>
            {loading ? 'Отправка...' : 'Войти по magic link'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
