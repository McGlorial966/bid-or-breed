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
import { Checkbox } from '@/components/ui/checkbox';
import { Search, UserPlus, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface AddMembersModalProps {
  open: boolean;
  onClose: () => void;
  roomId: string;
  existingMemberIds: string[];
  onMembersAdded: () => void;
}

interface UserItem {
  id: string;
  full_name: string;
}

const AddMembersModal: React.FC<AddMembersModalProps> = ({
  open,
  onClose,
  roomId,
  existingMemberIds,
  onMembersAdded,
}) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<UserItem[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserItem[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (open) {
      fetchUsers();
      setSelectedUsers([]);
      setSearchQuery('');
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
        .select('id, full_name')
        .not('id', 'in', `(${existingMemberIds.join(',')})`)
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

  const addMembers = async () => {
    if (selectedUsers.length === 0) return;

    setAdding(true);
    try {
      const participants = selectedUsers.map((userId) => ({
        room_id: roomId,
        user_id: userId,
        role: 'member',
      }));

      const { error } = await (supabase as any)
        .from('chat_participants')
        .insert(participants);

      if (error) throw error;

      toast({
        title: 'Members added',
        description: `${selectedUsers.length} member(s) added to the group.`,
      });

      onMembersAdded();
      onClose();
    } catch (error) {
      console.error('Error adding members:', error);
      toast({
        title: 'Error',
        description: 'Failed to add members.',
        variant: 'destructive',
      });
    } finally {
      setAdding(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Add Members
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search users..."
              className="pl-9"
            />
          </div>

          {/* User List */}
          <div className="max-h-64 overflow-y-auto border rounded-lg">
            {loading ? (
              <div className="flex justify-center p-4">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <p className="p-4 text-center text-muted-foreground text-sm">
                No users available to add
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
                  <span className="font-medium text-sm">
                    {userItem.full_name || 'Unknown'}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose} disabled={adding}>
              Cancel
            </Button>
            <Button
              onClick={addMembers}
              disabled={selectedUsers.length === 0 || adding}
            >
              {adding ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                `Add ${selectedUsers.length} Member${selectedUsers.length !== 1 ? 's' : ''}`
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddMembersModal;
