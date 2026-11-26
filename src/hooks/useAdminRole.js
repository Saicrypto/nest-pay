import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase"; // adjust path to your supabase client
import { useUser } from "../context/UserContext";

export function useAdminRole() {
  const { user, loading: userLoading } = useUser();
  const [isAdmin, setIsAdmin] = useState(false);
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkRole() {
      if (userLoading) return;

      if (!user) {
        if (active) {
          setIsAdmin(false);
          setRoleLoading(false);
        }
        return;
      }

      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (active) {
        setIsAdmin(Boolean(data));
        setRoleLoading(false);
      }
    }

    checkRole();
    return () => {
      active = false;
    };
  }, [user, userLoading]);

  return { isAdmin, roleLoading };
}