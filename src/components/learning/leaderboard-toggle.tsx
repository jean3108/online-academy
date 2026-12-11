"use client";
import * as React from "react";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { setLeaderboardVisibilityAction } from "@/lib/learning/learner-actions";

export function LeaderboardToggle({ visible }: { visible: boolean }) {
  const [on, setOn] = React.useState(visible);
  const [pending, start] = React.useTransition();
  return (
    <div className="flex items-center gap-3">
      <Switch
        id="classement-visible"
        checked={on}
        disabled={pending}
        onCheckedChange={(v) => {
          setOn(v);
          start(async () => {
            const res = await setLeaderboardVisibilityAction(v);
            if (!res.ok) {
              setOn(!v);
              toast.error(res.error);
            } else toast.success(v ? "Vous apparaissez dans le classement." : "Vous n'apparaissez plus dans le classement.");
          });
        }}
      />
      <label htmlFor="classement-visible" className="text-sm">
        Apparaître dans le classement (prénom et initiale)
      </label>
    </div>
  );
}
