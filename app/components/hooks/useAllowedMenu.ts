import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export function useAllowedMenu() {
  const { data: session, status: sessionStatus } = useSession(); // 👈 get status
  const { status } = useGlobalState();
  const lang = status.setting?.lang;
  const userId = session?.user?.id;

  const [allowedMenuIds, setAllowedMenuIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Wait until session is ready
    if (sessionStatus === "loading") return;

    // No user → stop loading
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchAllowedMenu = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/getUserMenu?sign_up_id=${userId}`);
        if (!res.ok)
          throw new Error(
            lang === "en"
              ? "Failed to fetch allowed menus"
              : "የተፈቀዱ ማውጫዎችን ማምጣት አልተሳካም።",
          );

        const data = await res.json();
        setAllowedMenuIds(data.urlIds || []);
      } catch (err) {
        console.error(err);
        setAllowedMenuIds([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAllowedMenu();
  }, [userId, sessionStatus]);

  return { allowedMenuIds, loading };
}
