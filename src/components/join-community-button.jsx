import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
/**
 * Props:
 * - communityId: string
 * - userId: string
 * - isMember: boolean
 * - communityName: string
 * - minCreditsRequired?: number
 * - userBalance: number
 * - onRefresh?: () => void   // replaces Next.js router.refresh()
 */
export function JoinCommunityButton({
  communityId,
  userId,
  isMember,
  communityName,
  minCreditsRequired = 0,
  userBalance,
  onRefresh,
}) {
  const [isLoading, setIsLoading] = useState(false);

  const handleJoin = async () => {
    if (
      !isMember &&
      minCreditsRequired > 0 &&
      userBalance < minCreditsRequired
    ) {
      toast.error("Insufficient credits", {
        description: `You need ${
          minCreditsRequired - userBalance
        } more credits to join this community.`,
      });
      return;
    }

    setIsLoading(true);
    try {
      if (isMember) {
        await apiFetch(`/api/communities/${communityId}/leave`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: userId }),
        });
        toast.success("Left community", {
          description: `You have left ${communityName}.`,
        });
      } else {
        await apiFetch(`/api/communities/${communityId}/join`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: userId }),
        });
        toast.success("Joined community", {
          description: `Welcome to ${communityName}!`,
        });
      }

      onRefresh?.();
    } catch (err) {
      toast.error("Action failed", {
        description: err.message || "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleJoin}
      disabled={isLoading}
      variant={isMember ? "outline" : "default"}
    >
      {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
      {isMember ? "Leave Community" : "Join Community"}
    </Button>
  );
}
