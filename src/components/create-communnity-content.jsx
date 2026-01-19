import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar, BarChart3, MessageSquare, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

/**
 * Props:
 * - userId: number
 * - communityId: string|number
 * - onCreated?: () => void
 */
export function CreateCommunityContent({ userId, communityId, onCreated }) {
  const [postContent, setPostContent] = useState("");
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [pollDuration, setPollDuration] = useState("24");
  const [eventTitle, setEventTitle] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [eventDurationHours, setEventDurationHours] = useState("2");
  const [eventLocation, setEventLocation] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const addPollOption = () => {
    if (pollOptions.length < 6) setPollOptions((prev) => [...prev, ""]);
  };

  const updatePollOption = (index, value) => {
    setPollOptions((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  const removePollOption = (index) => {
    if (pollOptions.length > 2) {
      setPollOptions((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const handlePostSubmit = async () => {
    const content = postContent.trim();
    if (!content) {
      toast.error("Post content required", {
        description: "Post content cannot be empty.",
      });
      return;
    }

    setIsLoading(true);
    try {
      await apiFetch(`/api/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_id: userId,
          type: "post",
          content,
          community_id: Number(communityId),
        }),
      });

      toast.success("Post created", {
        description: "Your post was published successfully.",
      });
      setPostContent("");
      onCreated?.();
    } catch (err) {
      toast.error("Failed to create post", {
        description: err?.message || "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePollSubmit = async () => {
    const question = pollQuestion.trim();
    const validOptions = pollOptions.map((x) => x.trim()).filter(Boolean);
    const durationHours = Number.parseInt(pollDuration, 10);

    if (!question) {
      toast.error("Poll question required", {
        description: "Please enter a poll question.",
      });
      return;
    }
    if (validOptions.length < 2) {
      toast.error("Invalid poll", {
        description: "Poll must have at least 2 options.",
      });
      return;
    }
    if (
      !Number.isFinite(durationHours) ||
      durationHours < 1 ||
      durationHours > 168
    ) {
      toast.error("Invalid duration", {
        description: "Poll duration must be between 1 and 168 hours.",
      });
      return;
    }

    setIsLoading(true);
    try {
      await apiFetch(`/api/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_id: userId,
          type: "poll",
          question,
          poll_options: validOptions, // backend supports poll_options and options
          duration_hours: durationHours,
          community_id: Number(communityId),
        }),
      });

      toast.success("Poll created", {
        description: "Your poll was created successfully.",
      });
      setPollQuestion("");
      setPollOptions(["", ""]);
      setPollDuration("24");
      onCreated?.();
    } catch (err) {
      toast.error("Failed to create poll", {
        description: err?.message || "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEventSubmit = async () => {
    const title = eventTitle.trim();
    const location = eventLocation.trim();

    if (!title || !eventDate || !eventTime || !location) {
      toast.error("Missing required fields", {
        description: "Event title, date, time, and location are required.",
      });
      return;
    }

    const start = new Date(`${eventDate}T${eventTime}`);
    if (Number.isNaN(start.getTime())) {
      toast.error("Invalid date/time", {
        description: "Please enter a valid event date and time.",
      });
      return;
    }

    const dur = Number(eventDurationHours);
    const end = new Date(
      start.getTime() + (Number.isFinite(dur) ? dur : 2) * 60 * 60 * 1000,
    );

    setIsLoading(true);
    try {
      await apiFetch(`/api/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_id: userId,
          type: "event",
          title,
          description: eventDescription.trim() || null,
          start_date: start.toISOString(),
          end_date: end.toISOString(),
          location,
          community_id: Number(communityId),
        }),
      });

      toast.success("Event created", {
        description: "Your event has been scheduled successfully.",
      });

      setEventTitle("");
      setEventDescription("");
      setEventDate("");
      setEventTime("");
      setEventDurationHours("2");
      setEventLocation("");

      onCreated?.();
    } catch (err) {
      toast.error("Failed to create event", {
        description: err?.message || "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-4">
      <Tabs defaultValue="post" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-4">
          <TabsTrigger value="post" className="gap-2" disabled={isLoading}>
            <MessageSquare className="w-4 h-4" />
            Post
          </TabsTrigger>
          <TabsTrigger value="poll" className="gap-2" disabled={isLoading}>
            <BarChart3 className="w-4 h-4" />
            Poll
          </TabsTrigger>
          <TabsTrigger value="event" className="gap-2" disabled={isLoading}>
            <Calendar className="w-4 h-4" />
            Event
          </TabsTrigger>
        </TabsList>

        <TabsContent value="post" className="space-y-4">
          <Textarea
            placeholder="Share something with the community..."
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            className="min-h-24 resize-none"
            disabled={isLoading}
          />
          <Button
            onClick={handlePostSubmit}
            className="w-full"
            disabled={isLoading || !postContent.trim()}
          >
            {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Post
          </Button>
        </TabsContent>

        <TabsContent value="poll" className="space-y-4">
          <Input
            placeholder="Ask a question..."
            value={pollQuestion}
            onChange={(e) => setPollQuestion(e.target.value)}
            disabled={isLoading}
          />

          {pollOptions.map((option, index) => (
            <div key={index} className="flex gap-2">
              <Input
                placeholder={`Option ${index + 1}`}
                value={option}
                onChange={(e) => updatePollOption(index, e.target.value)}
                disabled={isLoading}
              />
              {pollOptions.length > 2 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removePollOption(index)}
                  disabled={isLoading}
                >
                  ×
                </Button>
              )}
            </div>
          ))}

          {pollOptions.length < 6 && (
            <Button
              variant="outline"
              onClick={addPollOption}
              className="w-full bg-transparent"
              disabled={isLoading}
            >
              Add Option
            </Button>
          )}

          <Label>Poll Duration (hours)</Label>
          <Input
            type="number"
            min="1"
            max="168"
            value={pollDuration}
            onChange={(e) => setPollDuration(e.target.value)}
            disabled={isLoading}
          />

          <Button
            onClick={handlePollSubmit}
            className="w-full"
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Create Poll
          </Button>
        </TabsContent>

        <TabsContent value="event" className="space-y-4">
          <Input
            placeholder="Event title"
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            disabled={isLoading}
          />

          <Textarea
            placeholder="Event description"
            value={eventDescription}
            onChange={(e) => setEventDescription(e.target.value)}
            disabled={isLoading}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              disabled={isLoading}
            />
            <Input
              type="time"
              value={eventTime}
              onChange={(e) => setEventTime(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Duration (hours)</Label>
              <Input
                type="number"
                min="0.5"
                max="24"
                step="0.5"
                value={eventDurationHours}
                onChange={(e) => setEventDurationHours(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label>Location</Label>
              <Input
                placeholder="Location"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <Button
            onClick={handleEventSubmit}
            className="w-full"
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Create Event
          </Button>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
