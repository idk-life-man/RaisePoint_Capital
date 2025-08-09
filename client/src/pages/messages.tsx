import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import Sidebar from "@/components/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageCircle, Plus, Search, Send } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Messages() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [composeForm, setComposeForm] = useState({
    receiverId: "",
    subject: "",
    content: ""
  });

  const { data: messages, isLoading } = useQuery({
    queryKey: ["/api/messages"],
    enabled: !!user,
  });

  const { data: users } = useQuery({
    queryKey: ["/api/users"],
    enabled: !!user && isComposeOpen,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: typeof composeForm) => {
      const res = await apiRequest("POST", "/api/messages", messageData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/unread-count"] });
      setIsComposeOpen(false);
      setComposeForm({ receiverId: "", subject: "", content: "" });
      toast({
        title: "Message sent",
        description: "Your message has been sent successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to send message",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (messageId: string) => {
      await apiRequest("PUT", `/api/messages/${messageId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/unread-count"] });
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeForm.receiverId || !composeForm.subject || !composeForm.content) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    sendMessageMutation.mutate(composeForm);
  };

  const handleMarkAsRead = (messageId: string, isRead: boolean) => {
    if (!isRead) {
      markAsReadMutation.mutate(messageId);
    }
  };

  const filteredMessages = (messages as any[])?.filter((message: any) => {
    const senderName = message.sender?.fullName || message.sender?.username || '';
    const subject = message.subject || '';
    const query = searchQuery.toLowerCase();
    return senderName.toLowerCase().includes(query) || subject.toLowerCase().includes(query);
  }) || [];

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading messages...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Messages</h2>
              <p className="text-gray-600">Communicate with players and investors</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search messages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-search-messages"
                />
              </div>
              <Dialog open={isComposeOpen} onOpenChange={setIsComposeOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-white" data-testid="button-compose-message">
                    <Plus className="w-4 h-4 mr-2" />
                    Compose
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Compose Message</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSendMessage} className="space-y-4">
                    <div>
                      <Label htmlFor="receiver">To</Label>
                      <Select 
                        value={composeForm.receiverId} 
                        onValueChange={(value) => setComposeForm({ ...composeForm, receiverId: value })}
                      >
                        <SelectTrigger data-testid="select-message-receiver">
                          <SelectValue placeholder="Select recipient" />
                        </SelectTrigger>
                        <SelectContent>
                          {users?.map((user: any) => (
                            <SelectItem key={user.id} value={user.id}>
                              {user.fullName || user.username} ({user.role})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="subject">Subject</Label>
                      <Input
                        id="subject"
                        data-testid="input-message-subject"
                        value={composeForm.subject}
                        onChange={(e) => setComposeForm({ ...composeForm, subject: e.target.value })}
                        placeholder="Enter subject"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="content">Message</Label>
                      <Textarea
                        id="content"
                        data-testid="textarea-message-content"
                        value={composeForm.content}
                        onChange={(e) => setComposeForm({ ...composeForm, content: e.target.value })}
                        placeholder="Type your message..."
                        rows={4}
                        required
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setIsComposeOpen(false)}
                        data-testid="button-cancel-message"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        className="bg-primary text-white"
                        disabled={sendMessageMutation.isPending}
                        data-testid="button-send-message"
                      >
                        <Send className="w-4 h-4 mr-2" />
                        {sendMessageMutation.isPending ? "Sending..." : "Send"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {filteredMessages.length > 0 ? (
            <div className="space-y-4">
              {(filteredMessages as any[]).map((message: any, index: number) => {
                const senderName = message.sender?.fullName || message.sender?.username || 'Unknown Sender';
                const timeAgo = formatDistanceToNow(new Date(message.createdAt), { addSuffix: true });

                return (
                  <Card 
                    key={message.id} 
                    className={`cursor-pointer hover:shadow-md transition-shadow ${!message.isRead ? 'bg-blue-50 border-blue-200' : ''}`}
                    onClick={() => handleMarkAsRead(message.id, message.isRead)}
                    data-testid={`card-message-${index}`}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4 flex-1">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className="bg-primary text-white">
                              {senderName.split(' ').map((n: any) => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className={`font-semibold ${!message.isRead ? 'text-gray-900' : 'text-gray-700'}`} data-testid={`text-sender-name-${index}`}>
                                {senderName}
                              </h3>
                              {!message.isRead && (
                                <Badge className="bg-primary text-white" data-testid={`badge-unread-${index}`}>
                                  New
                                </Badge>
                              )}
                              <span className="text-sm text-gray-500" data-testid={`text-message-time-${index}`}>
                                {timeAgo}
                              </span>
                            </div>
                            <h4 className={`text-lg mb-2 ${!message.isRead ? 'font-semibold text-gray-900' : 'text-gray-800'}`} data-testid={`text-message-subject-${index}`}>
                              {message.subject}
                            </h4>
                            <p className="text-gray-600 line-clamp-2" data-testid={`text-message-content-${index}`}>
                              {message.content}
                            </p>
                          </div>
                        </div>
                        <div className="ml-4">
                          <MessageCircle className={`w-5 h-5 ${!message.isRead ? 'text-primary' : 'text-gray-400'}`} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchQuery ? `No messages found for "${searchQuery}"` : "No messages yet"}
              </h3>
              <p className="text-gray-600 mb-6">
                {searchQuery ? "Try adjusting your search terms." : "Start a conversation with players and investors."}
              </p>
              {!searchQuery && (
                <Button 
                  className="bg-primary text-white" 
                  onClick={() => setIsComposeOpen(true)}
                  data-testid="button-send-first-message"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Send Your First Message
                </Button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
