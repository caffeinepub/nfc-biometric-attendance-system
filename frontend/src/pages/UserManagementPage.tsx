import React, { useState, useMemo } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from '@tanstack/react-router';
import {
  useAllProfiles,
  useAllNfcCards,
  useAllBiometricIds,
  useRegisterUser,
  useAssignNfcCard,
  useAssignBiometricId,
  useDeactivateNfcCard,
  useDeactivateBiometricId
} from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { toast } from 'sonner';
import { UserPlus, Wifi, Fingerprint, Loader2, Trash2, Users } from 'lucide-react';
import { cn } from '../lib/utils';

interface UserRow {
  id: string;
  nfcCardId?: string;
  biometricId?: string;
}

export default function UserManagementPage() {
  const navigate = useNavigate();
  const { isAdmin, isAdminLoading } = useAuth();

  const { data: profiles, isLoading: profilesLoading } = useAllProfiles();
  const { data: nfcCards, isLoading: nfcLoading } = useAllNfcCards();
  const { data: biometricIds, isLoading: bioLoading } = useAllBiometricIds();

  const registerUser = useRegisterUser();
  const assignNfc = useAssignNfcCard();
  const assignBio = useAssignBiometricId();
  const deactivateNfc = useDeactivateNfcCard();
  const deactivateBio = useDeactivateBiometricId();

  // Register form
  const [regOpen, setRegOpen] = useState(false);
  const [regId, setRegId] = useState('');
  const [regName, setRegName] = useState('');
  const [regError, setRegError] = useState('');

  // Assign NFC form
  const [nfcOpen, setNfcOpen] = useState(false);
  const [nfcUserId, setNfcUserId] = useState('');
  const [nfcCardId, setNfcCardId] = useState('');
  const [nfcError, setNfcError] = useState('');

  // Assign Biometric form
  const [bioOpen, setBioOpen] = useState(false);
  const [bioUserId, setBioUserId] = useState('');
  const [bioId, setBioId] = useState('');
  const [bioError, setBioError] = useState('');

  // Build user rows from NFC and biometric maps
  const userRows = useMemo<UserRow[]>(() => {
    const idSet = new Set<string>();
    const nfcMap = new Map<string, string>(); // userId -> cardId
    const bioMap = new Map<string, string>(); // userId -> bioId

    if (nfcCards) {
      nfcCards.forEach(([cardId, userId]) => {
        idSet.add(userId);
        nfcMap.set(userId, cardId);
      });
    }
    if (biometricIds) {
      biometricIds.forEach(([bId, userId]) => {
        idSet.add(userId);
        bioMap.set(userId, bId);
      });
    }

    return Array.from(idSet).map((id) => ({
      id,
      nfcCardId: nfcMap.get(id),
      biometricId: bioMap.get(id)
    }));
  }, [nfcCards, biometricIds]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regId.trim() || !regName.trim()) {
      setRegError('Both ID and name are required.');
      return;
    }
    setRegError('');
    try {
      await registerUser.mutateAsync({ id: regId.trim(), name: regName.trim() });
      toast.success(`User "${regName}" registered successfully.`);
      setRegOpen(false);
      setRegId('');
      setRegName('');
    } catch (err: any) {
      setRegError(err?.message ?? 'Registration failed.');
    }
  };

  const handleAssignNfc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nfcUserId.trim() || !nfcCardId.trim()) {
      setNfcError('Both User ID and Card ID are required.');
      return;
    }
    setNfcError('');
    try {
      await assignNfc.mutateAsync({ userId: nfcUserId.trim(), cardId: nfcCardId.trim() });
      toast.success('NFC card assigned successfully.');
      setNfcOpen(false);
      setNfcUserId('');
      setNfcCardId('');
    } catch (err: any) {
      setNfcError(err?.message ?? 'Assignment failed.');
    }
  };

  const handleAssignBio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bioUserId.trim() || !bioId.trim()) {
      setBioError('Both User ID and Biometric ID are required.');
      return;
    }
    setBioError('');
    try {
      await assignBio.mutateAsync({ userId: bioUserId.trim(), biometricId: bioId.trim() });
      toast.success('Biometric ID assigned successfully.');
      setBioOpen(false);
      setBioUserId('');
      setBioId('');
    } catch (err: any) {
      setBioError(err?.message ?? 'Assignment failed.');
    }
  };

  const handleDeactivateNfc = async (cardId: string) => {
    try {
      await deactivateNfc.mutateAsync(cardId);
      toast.success('NFC card deactivated.');
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to deactivate NFC card.');
    }
  };

  const handleDeactivateBio = async (bId: string) => {
    try {
      await deactivateBio.mutateAsync(bId);
      toast.success('Biometric ID deactivated.');
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to deactivate biometric ID.');
    }
  };

  if (!isAdminLoading && !isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="text-4xl">🔒</div>
          <h2 className="text-xl font-semibold">Access Denied</h2>
          <p className="text-muted-foreground">Admin access required.</p>
          <Button onClick={() => navigate({ to: '/profile' })}>Go to Profile</Button>
        </div>
      </div>
    );
  }

  const isTableLoading = profilesLoading || nfcLoading || bioLoading;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-muted-foreground mt-1">
            Register users and assign NFC cards or biometric IDs
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Button onClick={() => setRegOpen(true)} className="gap-2">
            <UserPlus className="w-4 h-4" />
            Register User
          </Button>
          <Button variant="outline" onClick={() => setNfcOpen(true)} className="gap-2">
            <Wifi className="w-4 h-4" />
            Assign NFC
          </Button>
          <Button variant="outline" onClick={() => setBioOpen(true)} className="gap-2">
            <Fingerprint className="w-4 h-4" />
            Assign Biometric
          </Button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: 'Total Profiles',
            value: profiles?.length ?? 0,
            icon: <Users className="w-4 h-4" />,
            color: 'text-primary'
          },
          {
            label: 'NFC Cards Assigned',
            value: nfcCards?.length ?? 0,
            icon: <Wifi className="w-4 h-4" />,
            color: 'text-primary'
          },
          {
            label: 'Biometrics Assigned',
            value: biometricIds?.length ?? 0,
            icon: <Fingerprint className="w-4 h-4" />,
            color: 'text-success'
          }
        ].map((s) => (
          <Card key={s.label} className="shadow-card">
            <CardContent className="p-5 flex items-center gap-4">
              <div
                className={cn(
                  'w-10 h-10 rounded-xl bg-muted flex items-center justify-center',
                  s.color
                )}
              >
                {s.icon}
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Users table */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-base">Registered Users with Credentials</CardTitle>
          <CardDescription>Users with assigned NFC cards or biometric IDs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead>User ID</TableHead>
                  <TableHead>NFC Card</TableHead>
                  <TableHead>Biometric ID</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isTableLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <Skeleton className="h-4 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-24 rounded-full" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-24 rounded-full" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-8 w-20 ml-auto" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : userRows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center py-12 text-muted-foreground"
                    >
                      No users with assigned credentials yet.{' '}
                      <button
                        onClick={() => setRegOpen(true)}
                        className="text-primary hover:underline"
                      >
                        Register a user
                      </button>{' '}
                      and assign credentials.
                    </TableCell>
                  </TableRow>
                ) : (
                  userRows.map((user) => (
                    <TableRow key={user.id} className="data-table-row">
                      <TableCell>
                        <p className="font-mono text-xs text-muted-foreground">{user.id}</p>
                      </TableCell>
                      <TableCell>
                        {user.nfcCardId ? (
                          <span className="badge-nfc">
                            <Wifi className="w-3 h-3" /> {user.nfcCardId}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {user.biometricId ? (
                          <span className="badge-biometric">
                            <Fingerprint className="w-3 h-3" /> {user.biometricId}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {user.nfcCardId && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeactivateNfc(user.nfcCardId!)}
                              disabled={deactivateNfc.isPending}
                              className="h-7 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-1" />
                              NFC
                            </Button>
                          )}
                          {user.biometricId && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeactivateBio(user.biometricId!)}
                              disabled={deactivateBio.isPending}
                              className="h-7 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-1" />
                              Bio
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Register User Dialog */}
      <Dialog open={regOpen} onOpenChange={setRegOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Register New User</DialogTitle>
            <DialogDescription>
              Create a new user account. Assign NFC/biometric credentials separately.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reg-id">User ID</Label>
              <Input
                id="reg-id"
                placeholder="e.g. STU001 or a unique identifier"
                value={regId}
                onChange={(e) => setRegId(e.target.value)}
                disabled={registerUser.isPending}
              />
              <p className="text-xs text-muted-foreground">
                A unique identifier for this user (e.g. roll number)
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-name">Full Name</Label>
              <Input
                id="reg-name"
                placeholder="e.g. Arjun Sharma"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                disabled={registerUser.isPending}
              />
            </div>
            {regError && <p className="text-sm text-destructive">{regError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRegOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={registerUser.isPending}>
                {registerUser.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Registering...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" /> Register
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Assign NFC Dialog */}
      <Dialog open={nfcOpen} onOpenChange={setNfcOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign NFC Card</DialogTitle>
            <DialogDescription>Link an NFC card ID to a registered user.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAssignNfc} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nfc-user">User ID</Label>
              <Input
                id="nfc-user"
                placeholder="e.g. STU001"
                value={nfcUserId}
                onChange={(e) => setNfcUserId(e.target.value)}
                disabled={assignNfc.isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nfc-card">NFC Card ID</Label>
              <Input
                id="nfc-card"
                placeholder="e.g. NFC123456"
                value={nfcCardId}
                onChange={(e) => setNfcCardId(e.target.value)}
                disabled={assignNfc.isPending}
                className="font-mono"
              />
            </div>
            {nfcError && <p className="text-sm text-destructive">{nfcError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setNfcOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={assignNfc.isPending}>
                {assignNfc.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Assigning...
                  </>
                ) : (
                  <>
                    <Wifi className="w-4 h-4 mr-2" /> Assign NFC
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Assign Biometric Dialog */}
      <Dialog open={bioOpen} onOpenChange={setBioOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Biometric ID</DialogTitle>
            <DialogDescription>Link a biometric ID to a registered user.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAssignBio} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bio-user">User ID</Label>
              <Input
                id="bio-user"
                placeholder="e.g. STU001"
                value={bioUserId}
                onChange={(e) => setBioUserId(e.target.value)}
                disabled={assignBio.isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio-id">Biometric ID</Label>
              <Input
                id="bio-id"
                placeholder="e.g. BIO123456"
                value={bioId}
                onChange={(e) => setBioId(e.target.value)}
                disabled={assignBio.isPending}
                className="font-mono"
              />
            </div>
            {bioError && <p className="text-sm text-destructive">{bioError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setBioOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={assignBio.isPending}>
                {assignBio.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Assigning...
                  </>
                ) : (
                  <>
                    <Fingerprint className="w-4 h-4 mr-2" /> Assign Biometric
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
