import { useMemo, useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatDistanceToNow, format } from "date-fns";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Users, Check, Heart, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

/**
 * Props:
 * - posts: Array<Post>
 * - polls: Array<Poll>
 * - events: Array<Event>
 * - currentUserId: number
 * - onChanged?: () => void   // to refetch feed after actions
 */
export function CommunityContent({
  posts = [],
  polls = [],
  events = [],
  currentUserId,
  onChanged,
}) {
  const [pollVotes, setPollVotes] = useState({}); // { [pollId]: optionId }
  const [eventAttendance, setEventAttendance] = useState({}); // { [eventId]: boolean }
  const [liking, setLiking] = useState({}); // { [postId]: boolean }
  const [voting, setVoting] = useState({}); // { [pollId]: boolean }
  const [attending, setAttending] = useState({}); // { [eventId]: boolean }
  // Local state for optimistic updates
  const [postLikes, setPostLikes] = useState({}); // { [postId]: { count: number, liked: boolean } }
  const [pollData, setPollData] = useState({}); // { [pollId]: { options: [], total_votes: number } }
  const [eventData, setEventData] = useState({}); // { [eventId]: { attendees_count: number } }

  const allContent = useMemo(() => {
    return [
      ...posts.map((p) => ({ ...p, type: "post" })),
      ...polls.map((p) => ({ ...p, type: "poll" })),
      ...events.map((e) => ({ ...e, type: "event" })),
    ].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [posts, polls, events]);

  // Reset local state when props change (e.g., new content added)
  // Only reset if the content IDs have changed significantly
  useEffect(() => {
    const postIds = new Set(posts.map((p) => p.id));
    const pollIds = new Set(polls.map((p) => p.id));
    const eventIds = new Set(events.map((e) => e.id));

    // Clean up local state for items that no longer exist
    setPostLikes((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((id) => {
        if (!postIds.has(Number(id))) delete updated[id];
      });
      return updated;
    });

    setPollData((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((id) => {
        if (!pollIds.has(Number(id))) delete updated[id];
      });
      return updated;
    });

    setEventData((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((id) => {
        if (!eventIds.has(Number(id))) delete updated[id];
      });
      return updated;
    });
  }, [posts, polls, events]);

  const handleLike = async (post) => {
    if (!currentUserId) return;

    const currentLikes = postLikes[post.id] || {
      count: post.likes_count || 0,
      liked: post.liked_by_me || false,
    };

    // Optimistic update
    setPostLikes((prev) => ({
      ...prev,
      [post.id]: {
        count: currentLikes.liked
          ? currentLikes.count - 1
          : currentLikes.count + 1,
        liked: !currentLikes.liked,
      },
    }));

    setLiking((prev) => ({ ...prev, [post.id]: true }));
    try {
      const data = await apiFetch(`/api/posts/${post.id}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: currentUserId }),
      });

      // Update with server response
      setPostLikes((prev) => ({
        ...prev,
        [post.id]: {
          count: data.likes_count || currentLikes.count,
          liked: Boolean(data.liked_by_me),
        },
      }));
    } catch (err) {
      // Rollback on error
      setPostLikes((prev) => ({
        ...prev,
        [post.id]: currentLikes,
      }));
      toast.error("Failed to like", {
        description: err?.message || "Please try again.",
      });
    } finally {
      setLiking((prev) => ({ ...prev, [post.id]: false }));
    }
  };

  const handleVote = async (pollId, optionId) => {
    if (!currentUserId) return;

    const poll = polls.find((p) => p.id === pollId);
    if (!poll) return;

    const currentPollData = pollData[pollId] || {
      options: poll.options || [],
      total_votes: poll.total_votes || 0,
    };

    // Optimistic update
    const updatedOptions = currentPollData.options.map((opt) =>
      opt.id === optionId ? { ...opt, votes: (opt.votes || 0) + 1 } : opt,
    );

    setPollData((prev) => ({
      ...prev,
      [pollId]: {
        options: updatedOptions,
        total_votes: currentPollData.total_votes + 1,
      },
    }));

    setPollVotes((prev) => ({ ...prev, [pollId]: optionId }));
    setVoting((prev) => ({ ...prev, [pollId]: true }));

    try {
      const res = await apiFetch(`/api/posts/${pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: currentUserId, option_id: optionId }),
      });

      const pollRes = res.poll || res;
      // Update with server response
      setPollData((prev) => ({
        ...prev,
        [pollId]: {
          options: pollRes.options || updatedOptions,
          total_votes: pollRes.total_votes || currentPollData.total_votes + 1,
        },
      }));

      toast.success("Vote recorded", {
        description: "Your vote has been saved.",
      });
    } catch (err) {
      // Rollback on error
      setPollData((prev) => {
        const copy = { ...prev };
        delete copy[pollId];
        return copy;
      });
      setPollVotes((prev) => {
        const copy = { ...prev };
        delete copy[pollId];
        return copy;
      });
      toast.error("Vote failed", {
        description: err?.message || "Please try again.",
      });
    } finally {
      setVoting((prev) => ({ ...prev, [pollId]: false }));
    }
  };

  const handleAttendance = async (eventId, currentStatus) => {
    if (!currentUserId) return;

    const event = events.find((e) => e.id === eventId);
    if (!event) return;

    const currentEventData = eventData[eventId] || {
      attendees_count: event.attendees_count || 0,
    };

    // Optimistic update
    const newAttendingStatus = !currentStatus;
    setEventAttendance((prev) => ({ ...prev, [eventId]: newAttendingStatus }));
    setEventData((prev) => ({
      ...prev,
      [eventId]: {
        attendees_count: newAttendingStatus
          ? currentEventData.attendees_count + 1
          : Math.max(0, currentEventData.attendees_count - 1),
      },
    }));
    setAttending((prev) => ({ ...prev, [eventId]: true }));

    try {
      const res = await apiFetch(`/api/posts/${eventId}/attend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: currentUserId }),
      });

      // Update with server response
      setEventData((prev) => ({
        ...prev,
        [eventId]: {
          attendees_count:
            res.attendees_count ?? currentEventData.attendees_count,
        },
      }));
      setEventAttendance((prev) => ({
        ...prev,
        [eventId]: Boolean(res.is_attending),
      }));

      toast({
        title: res.is_attending ? "You're attending!" : "Attendance cancelled",
      });
    } catch (err) {
      // Rollback on error
      setEventAttendance((prev) => ({ ...prev, [eventId]: currentStatus }));
      setEventData((prev) => {
        const copy = { ...prev };
        delete copy[eventId];
        return copy;
      });
      toast.error("Action failed", {
        description: err?.message || "Please try again.",
      });
    } finally {
      setAttending((prev) => ({ ...prev, [eventId]: false }));
    }
  };

  if (allContent.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground">
            No content yet. Be the first to share something!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {allContent.map((item) => {
        // ---------------- POST ----------------
        if (item.type === "post") {
          const post = item;
          const isLiking = !!liking[post.id];
          const localLikeData = postLikes[post.id];
          const likesCount = localLikeData?.count ?? post.likes_count ?? 0;
          const isLiked = localLikeData?.liked ?? post.liked_by_me ?? false;

          return (
            <Card key={`post-${post.id}`}>
              <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-4">
                <Link to={`/profile/${post.profiles.username}`}>
                  <Avatar className="w-10 h-10">
                    <AvatarImage
                      src={post.profiles.avatar_url || "/placeholder.svg"}
                      alt={post.profiles.display_name}
                    />
                    <AvatarFallback>
                      {post.profiles.display_name?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Link>

                <div className="flex-1">
                  <Link
                    to={`/profile/${post.profiles.username}`}
                    className="hover:underline"
                  >
                    <p className="font-semibold">
                      {post.profiles.display_name}
                    </p>
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    @{post.profiles.username} •{" "}
                    {formatDistanceToNow(new Date(post.created_at), {
                      addSuffix: true,
                    })}
                  </p>

                  {/* content */}
                  <div className="mt-3">
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {post.content}
                    </p>
                  </div>

                  {/* actions */}
                  <div className="mt-4 flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLike(post)}
                      disabled={isLiking}
                      className={isLiked ? "text-red-500" : ""}
                    >
                      {isLiking ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Heart
                          className={`w-4 h-4 mr-2 ${
                            isLiked ? "fill-current" : ""
                          }`}
                        />
                      )}
                      {likesCount}
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          );
        }

        // ---------------- POLL ----------------
        if (item.type === "poll") {
          const poll = item;
          const localVote = pollVotes[poll.id];
          const userVote = localVote || poll.user_vote;
          const hasVoted = !!userVote;
          const isVoting = !!voting[poll.id];
          const localPollData = pollData[poll.id];
          const pollOptions = localPollData?.options || poll.options || [];
          const totalVotes =
            localPollData?.total_votes ?? poll.total_votes ?? 0;

          return (
            <Card key={`poll-${poll.id}`} className="border-secondary/20">
              <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-4">
                <Link to={`/profile/${poll.profiles.username}`}>
                  <Avatar className="w-10 h-10">
                    <AvatarImage
                      src={poll.profiles.avatar_url || "/placeholder.svg"}
                      alt={poll.profiles.display_name}
                    />
                    <AvatarFallback>
                      {poll.profiles.display_name?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Link>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/profile/${poll.profiles.username}`}
                      className="hover:underline"
                    >
                      <p className="font-semibold">
                        {poll.profiles.display_name}
                      </p>
                    </Link>
                    <Badge variant="secondary" className="text-xs">
                      Poll
                    </Badge>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    @{poll.profiles.username} • Ends{" "}
                    {formatDistanceToNow(new Date(poll.ends_at), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <h3 className="font-semibold text-lg">{poll.question}</h3>

                <div className="space-y-3">
                  {pollOptions.map((option) => {
                    const percentage =
                      totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
                    const isSelected = userVote === option.id;

                    return (
                      <div key={option.id}>
                        {hasVoted ? (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span
                                className={
                                  isSelected ? "font-medium text-secondary" : ""
                                }
                              >
                                {option.text}
                                {isSelected && (
                                  <Check className="inline w-4 h-4 ml-1" />
                                )}
                              </span>
                              <span className="text-muted-foreground">
                                {option.votes} ({percentage.toFixed(0)}%)
                              </span>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            className="w-full justify-start bg-transparent"
                            onClick={() => handleVote(poll.id, option.id)}
                            disabled={isVoting}
                          >
                            {isVoting && (
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            )}
                            {option.text}
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="text-sm text-muted-foreground text-center">
                  {totalVotes} total votes
                </p>
              </CardContent>
            </Card>
          );
        }

        // ---------------- EVENT ----------------
        if (item.type === "event") {
          const event = item;
          const localAttend = eventAttendance[event.id];
          const isAttending = localAttend ?? event.is_attending ?? false;
          const isDoing = !!attending[event.id];
          const localEventData = eventData[event.id];
          const attendeesCount =
            localEventData?.attendees_count ?? event.attendees_count ?? 0;

          return (
            <Card key={`event-${event.id}`} className="border-accent/20">
              <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-4">
                <Link to={`/profile/${event.profiles.username}`}>
                  <Avatar className="w-10 h-10">
                    <AvatarImage
                      src={event.profiles.avatar_url || "/placeholder.svg"}
                      alt={event.profiles.display_name}
                    />
                    <AvatarFallback>
                      {event.profiles.display_name?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Link>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/profile/${event.profiles.username}`}
                      className="hover:underline"
                    >
                      <p className="font-semibold">
                        {event.profiles.display_name}
                      </p>
                    </Link>
                    <Badge className="text-xs bg-accent text-accent-foreground">
                      Event
                    </Badge>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    @{event.profiles.username} •{" "}
                    {formatDistanceToNow(new Date(event.created_at), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg mb-2">{event.title}</h3>
                  {event.description && (
                    <p className="text-muted-foreground leading-relaxed">
                      {event.description}
                    </p>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {format(new Date(event.start_date), "PPP")} at{" "}
                      {format(new Date(event.start_date), "p")}
                    </span>
                  </div>

                  {event.location && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{event.location}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="w-4 h-4" />
                    <span>{attendeesCount} attending</span>
                  </div>
                </div>

                <Button
                  variant={isAttending ? "secondary" : "default"}
                  className="w-full"
                  onClick={() => handleAttendance(event.id, isAttending)}
                  disabled={isDoing}
                >
                  {isDoing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {isAttending ? "Attending ✓" : "Attend Event"}
                </Button>
              </CardContent>
            </Card>
          );
        }

        return null;
      })}
    </div>
  );
}
