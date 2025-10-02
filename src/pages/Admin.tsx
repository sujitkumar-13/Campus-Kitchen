import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Plus, Trash2, Edit, Send, Settings } from "lucide-react";
import { studentTeams, weeklyMenu } from "@/data/initialData";

export default function Admin() {
  const [students, setStudents] = useState(studentTeams.flat());
  const [newStudent, setNewStudent] = useState("");
  const [menus, setMenus] = useState(weeklyMenu);
  const [currentTeamIndex, setCurrentTeamIndex] = useState(0);

  useEffect(() => {
    const today = new Date().getDay();
    const lastSentDay = Number(localStorage.getItem("lastSentDay") ?? today);
    let savedTeamIndex = Number(localStorage.getItem("currentTeamIndex") ?? 0);

    if (today !== lastSentDay) {
      savedTeamIndex = (savedTeamIndex + 1) % studentTeams.length;
      localStorage.setItem("currentTeamIndex", savedTeamIndex.toString());
      localStorage.setItem("lastSentDay", today.toString());
    }

    setCurrentTeamIndex(savedTeamIndex);
  }, []);

  const handleAddStudent = () => {
    if (!newStudent.trim()) {
      toast.error("Please enter a student name");
      return;
    }
    setStudents([...students, newStudent]);
    setNewStudent("");
    toast.success("Student added successfully!");
  };

  const handleDeleteStudent = (index: number) => {
    setStudents(students.filter((_, i) => i !== index));
    toast.success("Student removed");
  };

  const handleSendToDiscord = async (message: string) => {
    try {
      const response = await fetch(
        "https://discord.com/api/webhooks/1422901320460927198/ZjoqTkdcsaSPe-h4qo32SP07EqYHyMFNcGGrwPFTLVPqQUXBwMUvFI62gc6x3phigvas",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: message,
          }),
        }
      );
      if (response.ok) {
        toast.success("Message sent to Discord channel!");
      } else {
        toast.error("Failed to send message to Discord.");
      }
    } catch (error) {
      toast.error("Error sending message to Discord.");
    }
  };

  const handleSendCurrentTeamToDiscord = async () => {
    const today = new Date().getDay();
    const savedTeamIndex = Number(localStorage.getItem("currentTeamIndex") ?? 0);
    setCurrentTeamIndex(savedTeamIndex);
    localStorage.setItem("lastSentDay", today.toString());
    const message = getFormattedDiscordMessage(savedTeamIndex);
    await handleSendToDiscord(message);
  };

  const Dharamshala = '<@&931085153466482748>'

  const getFormattedDiscordMessage = (teamIndex = currentTeamIndex) => {
    const today = new Date().getDay();
    const team = studentTeams[teamIndex];
    const teamLines = team.map((member, idx) =>
      idx === 0 ? `@${member} (T.L)` : `@${member}`
    );
    const menu = menus.find((m) => m.day === today);

    return `Food menu for Today

${teamLines.join("\n")}

Breakfast:- ${menu?.breakfast || ""}
Lunch:- ${menu?.lunch || ""}
Dinner:-${menu?.dinner || ""}

Please ensure to prepare and serve the meals on time. \n${Dharamshala}
Regards (F.C)`;
  };

  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  return (
    <div className="container mx-auto py-8 px-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-foreground">Admin Panel</h1>
          <p className="text-muted-foreground mt-2">Manage students, menus, and Discord notifications</p>
        </div>
        <Button
          onClick={handleSendCurrentTeamToDiscord}
          size="lg"
          className="gap-2"
        >
          <Send className="h-5 w-5" />
          Send to Discord
        </Button>
      </div>

      <Tabs defaultValue="students" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="menu">Menu</TabsTrigger>
          <TabsTrigger value="teams">Teams</TabsTrigger>
        </TabsList>

        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Add New Student</CardTitle>
              <CardDescription>Add a student to the kitchen duty roster</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Input
                  placeholder="Student name..."
                  value={newStudent}
                  onChange={(e) => setNewStudent(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddStudent()}
                />
                <Button onClick={handleAddStudent}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>All Students ({students.length})</CardTitle>
              <CardDescription>Manage the complete student roster</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {students.map((student, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <span className="font-medium text-foreground">{student}</span>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteStudent(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="menu" className="space-y-4">
          {menus.map((menu, index) => (
            <Card key={menu.day}>
              <CardHeader>
                <CardTitle>{dayNames[menu.day -1]}</CardTitle>
                <CardDescription>Edit menu for {dayNames[menu.day]}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Breakfast</Label>
                    <Input
                      value={menu.breakfast}
                      onChange={(e) => {
                        const newMenus = [...menus];
                        newMenus[index].breakfast = e.target.value;
                        setMenus(newMenus);
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Snack</Label>
                    <Input
                      value={menu.snack}
                      onChange={(e) => {
                        const newMenus = [...menus];
                        newMenus[index].snack = e.target.value;
                        setMenus(newMenus);
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Lunch</Label>
                    <Input
                      value={menu.lunch}
                      onChange={(e) => {
                        const newMenus = [...menus];
                        newMenus[index].lunch = e.target.value;
                        setMenus(newMenus);
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Dinner</Label>
                    <Input
                      value={menu.dinner}
                      onChange={(e) => {
                        const newMenus = [...menus];
                        newMenus[index].dinner = e.target.value;
                        setMenus(newMenus);
                      }}
                    />
                  </div>
                </div>
                <Button
                  onClick={() => toast.success(`${dayNames[menu.day]} menu updated!`)}
                  className="w-full"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Update Menu
                </Button>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="teams" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Kitchen Duty Teams</CardTitle>
              <CardDescription>View and manage team assignments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {studentTeams.map((team, teamIndex) => (
                  <div key={teamIndex} className="p-4 rounded-lg border bg-card">
                    <h3 className="font-semibold text-foreground mb-3">Team {teamIndex + 1}</h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {team.map((student, studentIndex) => (
                        <div key={studentIndex} className="p-2 rounded bg-muted/50 text-sm">
                          {student}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
