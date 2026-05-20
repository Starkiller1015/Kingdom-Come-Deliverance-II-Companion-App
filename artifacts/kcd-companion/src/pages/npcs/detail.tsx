import { useState } from "react";
import { useParams } from "wouter";
import { useGetNpc, getGetNpcQueryKey, useListNotes, getListNotesQueryKey, useCreateNote, useUpdateNote, useDeleteNote } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Mic, Save, Trash2, Edit2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { NpcPortraitPanel } from "@/components/NpcAvatar";

export default function NpcDetailPage() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [newNote, setNewNote] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");

  const { data: npc, isLoading: isNpcLoading } = useGetNpc(id, {
    query: { enabled: !!id, queryKey: getGetNpcQueryKey(id) }
  });

  const { data: notes, isLoading: isNotesLoading } = useListNotes(
    { entityType: "npc", entityId: id },
    { query: { enabled: !!id, queryKey: getListNotesQueryKey({ entityType: "npc", entityId: id }) } }
  );

  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  const handleSaveNote = () => {
    if (!newNote.trim()) return;
    createNote.mutate(
      { data: { entityType: "npc", entityId: id, content: newNote } },
      {
        onSuccess: () => {
          setNewNote("");
          queryClient.invalidateQueries({ queryKey: getListNotesQueryKey({ entityType: "npc", entityId: id }) });
          toast({ description: "Note saved." });
        }
      }
    );
  };

  const handleUpdateNote = (noteId: number) => {
    if (!editContent.trim()) return;
    updateNote.mutate(
      { id: noteId, data: { content: editContent } },
      {
        onSuccess: () => {
          setEditingNoteId(null);
          queryClient.invalidateQueries({ queryKey: getListNotesQueryKey({ entityType: "npc", entityId: id }) });
          toast({ description: "Note updated." });
        }
      }
    );
  };

  const handleDeleteNote = (noteId: number) => {
    deleteNote.mutate(
      { id: noteId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNotesQueryKey({ entityType: "npc", entityId: id }) });
          toast({ description: "Note deleted." });
        }
      }
    );
  };

  const toggleRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({ title: "Not supported", description: "Speech recognition not supported in this browser.", variant: "destructive" });
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setNewNote(prev => prev + (prev ? " " : "") + transcript);
      setIsRecording(false);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    recognition.start();
  };

  if (isNpcLoading) {
    return <div className="container p-8"><Skeleton className="h-10 w-1/3" /></div>;
  }

  if (!npc) return <div className="p-8 text-center">Character not found.</div>;

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-4xl animate-in fade-in pb-24">
      <div className="relative">
        <div className="absolute top-0 right-0">
          <FavoriteButton entityType="npc" entityId={npc.id} entityName={npc.name} className="h-12 w-12" />
        </div>

        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <NpcPortraitPanel name={npc.name} role={npc.role} />
          <div className="flex-1 min-w-0">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary tracking-tight">{npc.name}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <Badge variant="outline">{npc.role}</Badge>
              <Badge variant="secondary" className="bg-secondary/50">📍 {npc.location}</Badge>
              {npc.faction && <Badge variant="outline" className="border-border">Faction: {npc.faction}</Badge>}
              {npc.isShopkeeper && <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 border">🛒 Shopkeeper</Badge>}
            </div>
            {npc.description && (
              <p className="text-lg text-muted-foreground mt-6 leading-relaxed italic border-l-4 border-primary/30 pl-4 py-1">
                "{npc.description}"
              </p>
            )}
          </div>
        </div>
      </div>

      <Separator className="my-8 opacity-50" />

      <div className="grid md:grid-cols-2 gap-8">
        {(npc.services && npc.services.length > 0) && (
          <section className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
            <h2 className="text-2xl font-serif font-semibold mb-4 text-foreground">Services</h2>
            <ul className="space-y-2">
              {npc.services.map((svc, i) => (
                <li key={i} className="flex items-center gap-2 text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" /> {svc}
                </li>
              ))}
            </ul>
          </section>
        )}

        {(npc.quests && npc.quests.length > 0) && (
          <section className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
            <h2 className="text-2xl font-serif font-semibold mb-4 text-foreground">Related Quests</h2>
            <ul className="space-y-2">
              {npc.quests.map((quest, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <span className="text-primary mt-1">⚔️</span> {quest}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-serif font-bold mb-6 flex items-center gap-2">
          <span>📝</span> Personal Notes
        </h2>
        
        <div className="bg-card border border-border rounded-xl p-4 shadow-sm mb-8 space-y-4 relative">
          <Textarea 
            placeholder="Add a note about this character..." 
            value={newNote}
            onChange={e => setNewNote(e.target.value)}
            className="min-h-[100px] border-border/50 resize-y"
          />
          <div className="flex justify-between items-center">
            <Button 
              variant="outline" 
              size="icon"
              onClick={toggleRecording}
              className={isRecording ? "text-red-500 border-red-500/50 animate-pulse" : "text-muted-foreground"}
            >
              <Mic className="h-4 w-4" />
            </Button>
            <Button onClick={handleSaveNote} disabled={!newNote.trim() || createNote.isPending}>
              <Save className="h-4 w-4 mr-2" /> Save Note
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          {isNotesLoading ? <Skeleton className="h-24 w-full" /> : 
            notes?.map(note => (
              <div key={note.id} className="bg-background border border-border/60 rounded-lg p-4 group">
                {editingNoteId === note.id ? (
                  <div className="space-y-3">
                    <Textarea 
                      value={editContent} 
                      onChange={e => setEditContent(e.target.value)} 
                      className="min-h-[80px]"
                    />
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setEditingNoteId(null)}>Cancel</Button>
                      <Button size="sm" onClick={() => handleUpdateNote(note.id)} disabled={updateNote.isPending}>Save</Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="whitespace-pre-wrap text-foreground mb-3">{note.content}</p>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditingNoteId(note.id); setEditContent(note.content); }}>
                          <Edit2 className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDeleteNote(note.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          }
          {notes?.length === 0 && <p className="text-center text-muted-foreground py-4">No notes saved yet.</p>}
        </div>
      </section>
    </div>
  );
}