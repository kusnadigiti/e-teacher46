import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { createClient } from "@supabase/supabase-js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Supabase Admin Client
  const getSupabaseAdmin = () => {
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase configuration");
    }
    return createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  };

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // User Management API (Admin Only - in a real app, verify the caller's role via JWT)
  app.get("/api/users", async (req, res) => {
    try {
      const supabase = getSupabaseAdmin();
      const { data: users, error } = await supabase.auth.admin.listUsers();
      if (error) throw error;

      // Also fetch profiles to get roles
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("*");
      
      if (profilesError) throw profilesError;

      const combinedUsers = users.users.map((u) => {
        const profile = profiles?.find((p) => p.id === u.id);
        return {
          id: u.id,
          email: u.email,
          created_at: u.created_at,
          role: profile?.role || "siswa",
          name: profile?.name || "",
        };
      });

      res.json(combinedUsers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const { email, password, role, name } = req.body;
      const supabase = getSupabaseAdmin();
      
      // Create user in Auth
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

      if (authError) throw authError;

      // Create profile
      if (authData.user) {
        const { error: profileError } = await supabase.from("profiles").insert({
          id: authData.user.id,
          role,
          name,
          email,
        });
        if (profileError) throw profileError;
      }

      res.json(authData.user);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { role, name, password } = req.body;
      const supabase = getSupabaseAdmin();

      if (password) {
        const { error: authError } = await supabase.auth.admin.updateUserById(id, {
          password,
        });
        if (authError) throw authError;
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .update({ role, name })
        .eq("id", id);

      if (profileError) throw profileError;

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const supabase = getSupabaseAdmin();

      // Delete from profiles first
      await supabase.from("profiles").delete().eq("id", id);

      // Delete from Auth
      const { error: authError } = await supabase.auth.admin.deleteUser(id);
      if (authError) throw authError;

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
