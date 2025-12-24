import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Users, UserPlus, Crown, LogOut, Trash2, Loader2, Save } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import AddMembersModal from './AddMembersModal';

interface GroupSettingsProps {
  open: boolean;
  onClose: () => void;
  roomId: string;
  onLeave: () => void;
}

interface Member {
  id: string;
  user_id: string;
  role: string;
  full_name: string;
}

interface RoomDetails {
  name: string;
  description: string;
  created_by: string;
}

const GroupSettings: React.FC<GroupSettingsProps> = ({
  open,
  onClose,
  roomId,
  onLeave,
}) => {
  const { user } = useAuth();
  const [members, setMembers] = useState<Member[]>([]);
  const [roomDetails, setRoomDetails] = useState<RoomDetails | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showAddMembers, setShowAddMembers] = useState(false);

  const isAdmin = members.find((m) => m.user_id === user?.id)?.role === 'admin';
  const isCreator = roomDetails?.created_by === user?.id;

  useEffect(() => {
    if (open && roomId) {
      fetchData();
    }
  }, [open, roomId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch room details
      const { data: room, error: roomError } = await (supabase as any)
        .from('chat_rooms')
        .select('name, description, created_by')
        .eq('id', roomId)
        .single();

      if (roomError) throw roomError;
      setRoomDetails(room);
      setName(room.name || '');
      setDescription(room.description || '');

      // Fetch participants
      const { data: participants, error: partError } = await (supabase as any)
        .from('chat_participants')
        .select('id, user_id, role')
        .eq('room_id', roomId)
        .eq('is_active', true);

      if (partError) throw partError;

      // Fetch profiles for participants
      const userIds = participants.map((p: any) => p.user_id);
      const { data: profiles } = await (supabase as any)
        .from('profiles')
        .select('id, full_name')
        .in('id', userIds);

      const profileMap = new Map(profiles?.map((p: any) => [p.id, p.full_name]) || []);

      const membersWithNames = participants.map((p: any) => ({
        ...p,
        full_name: profileMap.get(p.user_id) || 'Unknown',
      }));

      setMembers(membersWithNames);
    } catch (error) {
      console.error('Error fetching group data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveChanges = async () => {
    if (!isAdmin) return;

    setSaving(true);
    try {
      const { error } = await (supabase as any)
        .from('chat_rooms')
        .update({
          name: name.trim(),
          description: description.trim() || null,
        })
        .eq('id', roomId);

      if (error) throw error;

      toast({ title: 'Group updated successfully' });
    } catch (error) {
      console.error('Error updating group:', error);
      toast({
        title: 'Error',
        description: 'Failed to update group settings.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const removeMember = async (participantId: string, userId: string) => {
    if (!isAdmin || userId === user?.id) return;

    try {
      const { error } = await (supabase as any)
        .from('chat_participants')
        .update({ is_active: false })
        .eq('id', participantId);

      if (error) throw error;

      setMembers((prev) => prev.filter((m) => m.id !== participantId));
      toast({ title: 'Member removed' });
    } catch (error) {
      console.error('Error removing member:', error);
    }
  };

  const leaveGroup = async () => {
    try {
      const { error } = await (supabase as any)
        .from('chat_participants')
        .update({ is_active: false })
        .eq('room_id', roomId)
        .eq('user_id', user?.id);

      if (error) throw error;

      toast({ title: 'You left the group' });
      onLeave();
      onClose();
    } catch (error) {
      console.error('Error leaving group:', error);
    }
  };

  const deleteGroup = async () => {
    if (!isCreator) return;

    try {
      // Deactivate all participants
      await (supabase as any)
        .from('chat_participants')
        .update({ is_active: false })
        .eq('room_id', roomId);

      toast({ title: 'Group deleted' });
      onLeave();
      onClose();
    } catch (error) {
      console.error('Error deleting group:', error);
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Group Settings
            </SheetTitle>
          </SheetHeader>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-6 mt-6">
              {/* Group Details */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Group Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={!isAdmin}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="desc">Description</Label>
                  <Textarea
                    id="desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={!isAdmin}
                    className="mt-1"
                    rows={2}
                  />
                </div>
                {isAdmin && (
                  <Button onClick={saveChanges} disabled={saving} className="w-full">
                    {saving ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    Save Changes
                  </Button>
                )}
              </div>

              {/* Members */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Members ({members.length})</Label>
                  {isAdmin && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAddMembers(true)}
                    >
                      <UserPlus className="w-4 h-4 mr-1" />
                      Add
                    </Button>
                  )}
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-2 bg-muted rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <span className="text-primary text-sm font-semibold">
                            {member.full_name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium">{member.full_name}</p>
                          {member.role === 'admin' && (
                            <div className="flex items-center gap-1 text-xs text-amber-600">
                              <Crown className="w-3 h-3" />
                              Admin
                            </div>
                          )}
                        </div>
                      </div>
                      {isAdmin && member.user_id !== user?.id && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMember(member.id, member.user_id)}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-4 border-t">
                <Button
                  variant="outline"
                  className="w-full text-destructive hover:text-destructive"
                  onClick={() => setShowLeaveDialog(true)}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Leave Group
                </Button>
                {isCreator && (
                  <Button
                    variant="destructive"
                    className="w-full"
                    onClick={() => setShowDeleteDialog(true)}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Group
                  </Button>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Add Members Modal */}
      <AddMembersModal
        open={showAddMembers}
        onClose={() => setShowAddMembers(false)}
        roomId={roomId}
        existingMemberIds={members.map((m) => m.user_id)}
        onMembersAdded={fetchData}
      />

      {/* Leave Confirmation */}
      <AlertDialog open={showLeaveDialog} onOpenChange={setShowLeaveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Leave Group?</AlertDialogTitle>
            <AlertDialogDescription>
              You will no longer be able to see messages from this group.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={leaveGroup}>Leave</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Group?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All members will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={deleteGroup} className="bg-destructive">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default GroupSettings;
