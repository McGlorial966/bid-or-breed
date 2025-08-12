import React, { useEffect, useState } from 'react';
import ResponsiveLayout from '@/components/ResponsiveLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Factor { id: string; friendly_name?: string; factor_type?: string }

const Security: React.FC = () => {
  const { toast } = useToast();
  const [enrolled, setEnrolled] = useState<Factor[]>([]);
  const [enrolling, setEnrolling] = useState(false);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [challengeId, setChallengeId] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Security & Login | Bid and Breed';
    fetchFactors();
  }, []);

  const fetchFactors = async () => {
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (error) {
      toast({ title: 'Failed to load MFA factors', variant: 'destructive' });
      return;
    }
    // Prefer TOTP factors if present; otherwise use all
    const factors = (data?.all ?? []) as Factor[];
    setEnrolled(factors.filter((f) => f.factor_type === 'totp' || !f.factor_type));
  };

  const startEnroll = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
      if (error || !data) throw error || new Error('Failed to start enrollment');
      const anyData = data as any;
      const totp = anyData.totp || {};
      const newFactorId: string = anyData.id;
      setFactorId(newFactorId);
      setQr(totp.qr_code || totp.qrCode || totp.uri || null);
      setEnrolling(true);
      // Create a challenge to verify this factor
      const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({ factorId: newFactorId });
      if (chErr || !challenge) throw chErr || new Error('Failed to create verification challenge');
      setChallengeId((challenge as any).id);
      toast({ title: 'TOTP enrollment started', description: 'Scan the QR in your authenticator app.' });
    } catch (e: any) {
      toast({ title: 'Enrollment failed', description: e.message || String(e), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const verifyEnroll = async () => {
    if (!factorId || !challengeId) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.mfa.verify({ factorId, challengeId, code });
      if (error) throw error;
      setEnrolling(false);
      setFactorId(null);
      setQr(null);
      setCode('');
      setChallengeId(null);
      await fetchFactors();
      toast({ title: 'Two-factor enabled' });
    } catch (e: any) {
      toast({ title: 'Verification failed', description: e.message || String(e), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const disableFactor = async (id: string) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId: id });
      if (error) throw error;
      await fetchFactors();
      toast({ title: 'Two-factor disabled' });
    } catch (e: any) {
      toast({ title: 'Disable failed', description: e.message || String(e), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ResponsiveLayout showFooter={false}>
      <main className="container mx-auto max-w-3xl px-4 py-6">
        <h1 className="text-2xl font-semibold mb-4">Security and Login</h1>
        <Card>
          <CardHeader>
            <CardTitle>Two-Factor Authentication (TOTP)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {enrolled.length > 0 && (
              <>
                <p className="text-muted-foreground">You have {enrolled.length} authenticator configured.</p>
                <div className="flex flex-col gap-2">
                  {enrolled.map((f) => (
                    <div key={f.id} className="flex items-center justify-between rounded-md border p-3">
                      <div className="text-sm">
                        <div className="font-medium">Authenticator</div>
                        <div className="text-muted-foreground text-xs">Factor ID: {f.id}</div>
                      </div>
                      <Button variant="destructive" onClick={() => disableFactor(f.id)} disabled={loading}>
                        Disable
                      </Button>
                    </div>
                  ))}
                </div>
                <Separator />
              </>
            )}

            {!enrolling ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Protect your account with a second step. Use any TOTP app (Google Authenticator, 1Password, Authy).
                  </p>
                </div>
                <Button onClick={startEnroll} disabled={loading}>
                  {enrolled.length > 0 ? 'Add another authenticator' : 'Enable two-factor'}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {qr && (
                  <div className="flex flex-col items-center gap-2">
                    {qr.startsWith('data:image') ? (
                      <img src={qr} alt="TOTP QR code for two-factor authentication" className="rounded-md" />
                    ) : (
                      <a href={qr} className="underline" target="_blank" rel="noreferrer">
                        Open OTP Auth URI
                      </a>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Scan this QR in your authenticator app, then enter the 6-digit code below.
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-2">
                  <Label htmlFor="code">6-digit code</Label>
                  <Input id="code" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <Button onClick={verifyEnroll} disabled={loading || code.length < 6}>Verify and enable</Button>
                  <Button variant="secondary" onClick={() => { setEnrolling(false); setFactorId(null); setQr(null); setCode(''); setChallengeId(null); }}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </ResponsiveLayout>
  );
};

export default Security;
