import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Plus, Trash2, Edit, Send } from "lucide-react";
import * as jwt_decode from "jwt-decode";

type StudentStatus = "Active" | "Inactive";

type Student = {
  _id?: string;
  name: string;
  discordId: string;
  status: StudentStatus;
};

type MenuItem = {
  _id?: string;
  day: number;
  breakfast: string;
  lunch: string;
  dinner: string;
};

type TeamMember = {
  name: string;
  discordId: string;
};

// Decoded JWT type
type DecodedToken = {
  exp: number;
  email: string;
};

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");

  const [students, setStudents] = useState<Student[]>([]);
  const [newStudentName, setNewStudentName] = useState("");
  const [newDiscordId, setNewDiscordId] = useState("");
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [teams, setTeams] = useState<TeamMember[][]>([
    [
      { name: "", discordId: "" },
      { name: "", discordId: "" },
      { name: "", discordId: "" },
      { name: "", discordId: "" },
    ],
  ]);

  const DharamshalaId = "<@&931085153466482748>";
  const API_BASE = import.meta.env.VITE_API_URL ?? "";
  const DISCORD_WEBHOOK =
    "https://discord.com/api/webhooks/1422901320460927198/ZjoqTkdcsaSPe-h4qo32SP07EqYHyMFNcGGrwPFTLVPqQUXBwMUvFI62gc6x3phigvas";
  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  // --- Auto-login if valid token exists ---
  useEffect(() => {
    const savedToken = localStorage.getItem("adminToken");
    if (savedToken) {
      try {
        const decoded: DecodedToken = (jwt_decode as any).default(savedToken);
        const now = Date.now() / 1000;
        if (decoded.exp > now) {
          setToken(savedToken);
          setLoggedIn(true);
        } else {
          localStorage.removeItem("adminToken");
        }
      } catch (err) {
        console.error("Invalid token:", err);
        localStorage.removeItem("adminToken");
      }
    }
  }, []);

  useEffect(() => {
    if (loggedIn) fetchData();
  }, [loggedIn]);

  const fetchData = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/admin-protected/data`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch initial data");
      const data = await res.json();

      setStudents(data.savedStudents || []);

      const dbMenus: MenuItem[] = Array.from({ length: 7 }, (_, i) => {
        const menuFromDB = data.menu?.find((m: MenuItem) => m.day === i + 1);
        return menuFromDB || { day: i + 1, breakfast: "", lunch: "", dinner: "" };
      });
      setMenus(dbMenus);

      if (data.teams && data.teams.length > 0) {
        const formattedTeams = data.teams.map((t: any) => t.members);
        setTeams(formattedTeams);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load data");
    }
  };

  // --- Login ---
  const handleLogin = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      toast.success("✅ Logged in successfully!");
      setToken(data.token);
      localStorage.setItem("adminToken", data.token);
      setLoggedIn(true);
    } catch (err) {
      console.error(err);
      toast.error("❌ Invalid email or password");
    }
  };

  if (!loggedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="w-full max-w-md p-6">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Admin Login</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" placeholder="Enter email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <Button onClick={handleLogin} className="w-full mt-2">Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const authHeader = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  // --- Student Handlers ---
  const handleAddStudent = async () => {
    if (!newStudentName.trim() || !newDiscordId.trim()) {
      toast.error("Name and Discord ID required!");
      return;
    }
    const payload = { name: newStudentName.trim(), discordId: newDiscordId.trim(), status: "Active" as StudentStatus };
    try {
      const res = await fetch(`${API_BASE}/api/admin-protected/students`, {
        method: "POST",
        headers: authHeader,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to add student");
      const data = await res.json();
      if (data.insertedId) {
        toast.success("Student added!");
        const newStudent: Student = { _id: data.insertedId, ...payload };
        setStudents([...students, newStudent]);
        setNewStudentName("");
        setNewDiscordId("");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to add student");
    }
  };

  const handleDeleteStudent = async (id?: string) => {
    if (!id) return;
    try {
      await fetch(`${API_BASE}/api/admin-protected/students/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      setStudents(students.filter((s) => s._id !== id));
      toast.success("Student deleted");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete student");
    }
  };

  const handleToggleStudentStatus = async (student: Student) => {
    if (!student._id) return;

    const newStatus: StudentStatus = student.status === "Active" ? "Inactive" : "Active";

    try {
      const res = await fetch(`${API_BASE}/api/admin-protected/students/${student._id}`, {
        method: "PUT",
        headers: authHeader,
        body: JSON.stringify({
          name: student.name,
          discordId: student.discordId,
          status: newStatus,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to update status");
      }

      setStudents((prev) =>
        prev.map((s) => (s._id === student._id ? { ...s, status: newStatus } : s))
      );
      toast.success(`Student status updated to ${newStatus}`);
    } catch (err) {
      console.error("❌ Failed to update student status:", err);
      toast.error("Failed to update student status");
    }
  };

  // --- Menu Handlers ---
  const handleUpdateMenu = async (menu: MenuItem) => {
    try {
      await fetch(`${API_BASE}/api/admin-protected/menu/${menu.day}`, {
        method: "PUT",
        headers: authHeader,
        body: JSON.stringify(menu),
      });
      toast.success(`Menu saved for ${dayNames[menu.day - 1]}`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save menu");
    }
  };

  // --- Teams Handlers ---
  const handleAddTeam = () => {
    setTeams([
      ...teams,
      [
        { name: "", discordId: "" },
        { name: "", discordId: "" },
        { name: "", discordId: "" },
        { name: "", discordId: "" },
      ],
    ]);
  };

  const handleSaveTeam = async (teamIndex: number) => {
    const team = teams[teamIndex];
    if (team.some((m) => !m.name.trim() || !m.discordId.trim())) {
      toast.error("Please fill all name and Discord ID fields!");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/admin-protected/teams/${teamIndex + 1}`, {
        method: "PUT",
        headers: authHeader,
        body: JSON.stringify({ members: team }),
      });
      if (!res.ok) throw new Error("Failed to save team");
      toast.success(`Team ${teamIndex + 1} saved successfully!`);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save team");
    }
  };

  const handleSendCurrentTeamToDiscord = async () => {
    try {
      if (teams.length === 0) {
        toast.error("No teams available!");
        return;
      }
      const dayMap = [6, 0, 1, 2, 3, 4, 5];
      const today = new Date();
      const todayIndex = dayMap[today.getDay()];
      const tomorrowIndex = (todayIndex + 1) % 7;
      const tomorrowMenu = menus[tomorrowIndex];
      if (!tomorrowMenu) {
        toast.error("Tomorrow's menu not found!");
        return;
      }
      const todayDateString = today.toDateString();
      let currentTeamIndex = Number(localStorage.getItem("currentTeamIndex") ?? 0);
      const lastSentDate = localStorage.getItem("lastSentDate");

      if (lastSentDate !== todayDateString) {
        currentTeamIndex = (currentTeamIndex + 1) % teams.length;
        localStorage.setItem("currentTeamIndex", currentTeamIndex.toString());
        localStorage.setItem("lastSentDate", todayDateString);
      }

      const nextTeamIndex = (currentTeamIndex + 1) % teams.length;
      const nextTeam = teams[nextTeamIndex];
      if (!nextTeam || nextTeam.length === 0) {
        toast.error("No team found!");
        return;
      }

      const formattedTeam = nextTeam
        .map((m, i) => (i === 0 ? `<@${m.discordId}> (T.L)` : `<@${m.discordId}>`))
        .join("\n");

      const message = `Food menu for Tomorrow 🍽️

${formattedTeam}

Breakfast: ${tomorrowMenu.breakfast || "-"}
Lunch: ${tomorrowMenu.lunch || "-"}
Dinner: ${tomorrowMenu.dinner || "-"}

${DharamshalaId}
Regards (F.C)`;

      const res = await fetch(DISCORD_WEBHOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: message, username: "Kitchen Coordinator" }),
      });

      if (!res.ok) throw new Error("Failed to send Discord message");
      toast.success("✅ Message sent to Discord successfully!");
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to send message to Discord");
    }
  };

  // --- Render ---
  return (
    <div className="container mx-auto py-8 px-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-0">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground">Admin Panel</h1>
          <p className="text-muted-foreground mt-1 sm:mt-2">Manage students, menus, and teams</p>
        </div>
        <Button
          onClick={handleSendCurrentTeamToDiscord}
          size="lg"
          className="gap-2 w-full md:w-auto"
        >
          <Send className="h-5 w-5" /> Send to Discord
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="teams" className="space-y-6">
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="menu">Menu</TabsTrigger>
          <TabsTrigger value="teams">Teams</TabsTrigger>
        </TabsList>

        {/* Students */}
        <TabsContent value="students" className="space-y-4">
          <Card className="overflow-auto">
            <CardHeader>
              <CardTitle>Add New Student</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4">
                <Input placeholder="Name" value={newStudentName} onChange={(e) => setNewStudentName(e.target.value)} />
                <Input placeholder="Discord ID" value={newDiscordId} onChange={(e) => setNewDiscordId(e.target.value)} />
                <Button onClick={handleAddStudent} className="w-full sm:w-auto flex justify-center items-center gap-2">
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-auto">
            <CardHeader>
              <CardTitle>All Students ({students.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {students.map((s) => (
                  <div key={s._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors gap-2">
                    <div>
                      <div className="font-medium text-foreground">{s.name}</div>
                      <div className="text-sm text-muted-foreground">Discord: {s.discordId}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleStudentStatus(s)}
                        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                          s.status === "Active" ? "bg-green-500 text-white" : "bg-red-500 text-white"
                        }`}
                      >
                        {s.status}
                      </button>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteStudent(s._id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Menu */}
        <TabsContent value="menu" className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {menus.map((menu) => (
              <Card key={menu.day} className="p-4 border rounded-xl shadow hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg font-bold">{dayNames[menu.day - 1]}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Label>Breakfast</Label>
                  <Input
                    value={menu.breakfast}
                    onChange={(e) =>
                      setMenus((prev) => prev.map((m) => (m.day === menu.day ? { ...m, breakfast: e.target.value } : m)))
                    }
                  />
                  <Label>Lunch</Label>
                  <Input
                    value={menu.lunch}
                    onChange={(e) =>
                      setMenus((prev) => prev.map((m) => (m.day === menu.day ? { ...m, lunch: e.target.value } : m)))
                    }
                  />
                  <Label>Dinner</Label>
                  <Input
                    value={menu.dinner}
                    onChange={(e) =>
                      setMenus((prev) => prev.map((m) => (m.day === menu.day ? { ...m, dinner: e.target.value } : m)))
                    }
                  />
                  <Button onClick={() => handleUpdateMenu(menu)} className="w-full mt-2 flex items-center justify-center gap-2">
                    <Edit className="h-4 w-4" /> Save Menu
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Teams */}
        <TabsContent value="teams" className="space-y-4">
          {teams.map((team, idx) => (
            <Card key={idx} className="p-4 rounded-lg border bg-card space-y-3 overflow-auto">
              <CardHeader>
                <CardTitle>Team {idx + 1}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {team.map((member, memberIdx) => (
                    <div key={memberIdx} className="flex flex-col sm:flex-row gap-2">
                      <Input
                        placeholder="Name"
                        value={member.name}
                        onChange={(e) => {
                          const updatedTeams = [...teams];
                          const typedName = e.target.value;
                          updatedTeams[idx][memberIdx].name = typedName;

                          const student = students.find(
                            (s) => s.name.toLowerCase() === typedName.toLowerCase()
                          );
                          updatedTeams[idx][memberIdx].discordId = student ? student.discordId : "NA";

                          setTeams(updatedTeams);
                        }}
                      />
                      <Input
                        placeholder="Discord ID"
                        value={member.discordId}
                        onChange={(e) => {
                          const updatedTeams = [...teams];
                          updatedTeams[idx][memberIdx].discordId = e.target.value;
                          setTeams(updatedTeams);
                        }}
                      />
                    </div>
                  ))}
                </div>
                <Button className="mt-3 w-full sm:w-auto" onClick={() => handleSaveTeam(idx)}>
                  Save Team
                </Button>
              </CardContent>
            </Card>
          ))}

          <div className="flex justify-center">
            <Button onClick={handleAddTeam} className="mt-4 flex items-center gap-2">
              <Plus className="h-5 w-5" /> Add Another Team
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
