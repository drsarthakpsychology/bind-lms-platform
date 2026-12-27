import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { Platform } from "react-native";

import { recheckNow, useOffline } from "@/api/online";
import { useConfig } from "@/api/queries";
import { session } from "@/auth";
import { BRAND } from "@/lib/brand";
import { config } from "@/lib/config";
import { openLink } from "@/lib/open";
import { storeUrlOf } from "@/lib/store-url";
import { Button, Quiet, say } from "@/next/kit";
import { Moment } from "./moment";

/** This version is too old for the server. */
export function UpdateGate({ storeUrl }: { storeUrl: string | null }) {
  const cfg = useConfig();
  const url = storeUrl ?? storeUrlOf(cfg.data?.storeUrl) ?? (Platform.OS === "ios" ? null : `${config.site}/app`);
  return (
    <Moment
      testID="update"
      pose="hello"
      title="Time for a new version"
      lead="This one is too old to go on. It takes about a minute."
      facts={[{ icon: "check", text: "Your work, notes and attendance are safe" }]}
      foot={
        <Button icon={url ? "download" : "message"} onPress={() => void openLink(url ?? BRAND.whatsapp)}>
          {url ? "Update the app" : "Write to us"}
        </Button>
      }
    />
  );
}

/** The account is paused. It lifts by itself. */
export function PausedGate({ message }: { message: string }) {
  const m = message.trim();
  return (
    <Moment
      testID="paused"
      pose="rest"
      title="Your account is paused"
      lead={m && !/paused/i.test(m) ? m : "Write to us and we sort it out together."}
      facts={[{ icon: "check", text: "Your work is kept. When the pause ends, everything is where you left it" }]}
      foot={
        <>
          <Button icon="message" onPress={() => void openLink(BRAND.whatsapp)}>
            Write to us
          </Button>
          <Quiet
            icon="refresh"
            onPress={() => {
              void session.refreshMe().then(() => {
                if (session.store.get().gate?.kind === "paused") say("Still paused");
              });
            }}
          >
            Look again
          </Quiet>
          <Quiet
            icon="leave"
            onPress={() => {
              session.clearGate();
              void session.signOut();
            }}
          >
            Log out
          </Quiet>
        </>
      }
    />
  );
}

/** This phone was signed out because the account was opened on another one. */
export function OtherPhone({ onContinue }: { onContinue: () => void }) {
  return (
    <Moment
      testID="other-device"
      pose="think"
      title="You are on another phone now"
      lead="VIBHA works on one phone at a time, so this one was signed out."
      facts={[{ icon: "warn", text: "Was that not you? Sign in here, then write to us, so we can keep your account safe" }]}
      foot={
        <>
          <Button icon="phone" onPress={onContinue}>
            Use this phone again
          </Button>
          <Quiet icon="message" onPress={() => void openLink(BRAND.whatsapp)}>
            Write to us
          </Quiet>
        </>
      }
    />
  );
}

/** Opened without internet and nothing is saved yet: rare, only after a new sign in. With saved pages the app simply opens. */
export function useNothingSaved(on: boolean): boolean {
  const offline = useOffline();
  const qc = useQueryClient();
  if (!on || !offline) return false;
  return !qc.getQueryCache().getAll().some((q) => q.state.data !== undefined && !["config", "me", "people-photos", "next"].includes(String(q.queryKey[0])));
}
export function NoInternet({ onTry }: { onTry?: () => Promise<unknown> }) {
  return (
    <Moment
      testID="no-internet"
      pose="think"
      title="No internet yet"
      lead="This phone has nothing saved so far. Open VIBHA once with internet. After that your days, cases and notes open without it too."
      facts={[{ icon: "offline", text: "Move to a place with signal, or switch on Wi-Fi or mobile data" }]}
      foot={
        <Button
          icon="refresh"
          onPress={async () => {
            await (onTry ? onTry() : recheckNow());
            return false;
          }}
        >
          Try again
        </Button>
      }
    />
  );
}
