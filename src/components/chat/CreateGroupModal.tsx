import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Search, Users, X, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface CreateGroupModalProps {
  open: boolean;
  onClose: () => void;
  onGroupCreated: (roomId: string) => void;
}

interface UserItem {
  id: string;
  full_name: string;
  account_type: string;
}

const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  open,
  onClose,
  onGroupCreated,
}) => {
  const { user } = useAuth();
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<UserItem[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserItem[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (open) {
      fetchUsers();
    }
  }, [open]);

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = users.filter((u) =>
        u.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(users);
    }
  }, [searchQuery, users]);

  const fetchUsers = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const { data, error } = await (supabase as any)
        .from('profiles')
        .select('id, full_name, account_type')
        .neq('id', user.id)
        .order('full_name');

      if (error) throw error;
      setUsers(data || []);
      setFilteredUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleUser = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const createGroup = async () => {
    if (!user || !groupName.trim() || selectedUsers.length === 0) {
      toast({
        title: 'Invalid input',
        description: 'Please enter a group name and select at least one member.',
        variant: 'destructive',
      });
      return;
    }

    setCreating(true);
    try {
      // Create the room
      const { data: room, error: roomError } = await (supabase as any)
        .from('chat_rooms')
        .insert({
          name: groupName.trim(),
          description: description.trim() || null,
          room_type: 'group',
          created_by: user.id,
        })
        .select()
        .single();

      if (roomError) throw roomError;

      // Add all participants including creator
      const participants = [
        { room_id: room.id, user_id: user.id, role: 'admin' },
        ...selectedUsers.map((userId) => ({
          room_id: room.id,
          user_id: userId,
          role: 'member',
        })),
      ];

      const { error: participantsError } = await (supabase as any)
        .from('chat_participants')
        .insert(participants);

      if (participantsError) throw participantsError;

      toast({
        title: 'Group created',
        description: `${groupName} has been created with ${selectedUsers.length + 1} members.`,
      });

      // Reset form
      setGroupName('');
      setDescription('');
      setSelectedUsers([]);
      setSearchQuery('');
      
      onGroupCreated(room.id);
      onClose();
    } catch (error) {
      console.error('Error creating group:', error);
      toast({
        title: 'Error',
        description: 'Failed to create group. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Create Group Chat
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Group Name */}
          <div>
            <Label htmlFor="group-name">Group Name *</Label>
            <Input
              id="group-name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Enter group name"
              className="mt-1"
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this group about?"
              className="mt-1"
              rows={2}
            />
          </div>

          {/* Member Selection */}
          <div>
            <Label>Add Members ({selectedUsers.length} selected)</Label>
            <div className="relative mt-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users..."
                className="pl-9"
              />
            </div>

            {/* Selected Users Pills */}
            {selectedUsers.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedUsers.map((userId) => {
                  const selectedUser = users.find((u) => u.id === userId);
                  return (
                    <div
                      key={userId}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full text-sm"
                    >
                      <span>{selectedUser?.full_name || 'Unknown'}</span>
                      <button onClick={() => toggleUser(userId)}>
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* User List */}
            <div className="mt-2 max-h-48 overflow-y-auto border rounded-lg">
              {loading ? (
                <div className="flex justify-center p-4">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : filteredUsers.length === 0 ? (
                <p className="p-4 text-center text-muted-foreground text-sm">
                  No users found
                </p>
              ) : (
                filteredUsers.map((userItem) => (
                  <div
                    key={userItem.id}
                    className="flex items-center gap-3 p-3 hover:bg-muted cursor-pointer"
                    onClick={() => toggleUser(userItem.id)}
                  >
                    <Checkbox checked={selectedUsers.includes(userItem.id)} />
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary text-sm font-semibold">
                        {userItem.full_name?.charAt(0).toUpperCase() || '?'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{userItem.full_name || 'Unknown'}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {userItem.account_type}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose} disabled={creating}>
              Cancel
            </Button>
            <Button
              onClick={createGroup}
              disabled={!groupName.trim() || selectedUsers.length === 0 || creating}
            >
              {creating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Group'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateGroupModal;
