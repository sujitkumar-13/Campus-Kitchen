import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, ChefHat, Users } from "lucide-react";

export default function Dashboard() {
  const todayIndex = new Date().getDay();

  const [currentDay, setCurrentDay] = useState(todayIndex);
  const [todaysTeam, setTodaysTeam] = useState<string[]>([]);
  const [todaysMenu, setTodaysMenu] = useState<any>({ breakfast: '', lunch: '', dinner: '' });
  const [studentTeams, setStudentTeams] = useState<string[][]>([]);
  const [weeklyMenu, setWeeklyMenu] = useState<any[]>([]);

  const [totalStudents, setTotalStudents] = useState(0);
  const [activeStudents, setActiveStudents] = useState(0);
  const [totalMenuItems, setTotalMenuItems] = useState(0);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const base = import.meta.env.VITE_API_URL ?? '';
        const res = await fetch(`${base}/api/initialData`);
        if (!res.ok) throw new Error('No data');
        const data = await res.json();
        if (!mounted) return;

        const savedStudents = data.savedStudents ?? [];
        const menu = data.menu ?? [];
        const teams = data.teams ?? [];

        const total = savedStudents.length;
        const active = savedStudents.filter((s: any) => s.status === "Active").length;
        const menuCount = menu.reduce((acc, day) => {
          let count = 0;
          if (day.breakfast) count++;
          if (day.lunch) count++;
          if (day.dinner) count++;
          if (day.snack) count++;
          return acc + count;
        }, 0);

        setStudentTeams(teams.map((t: any) => t.members.map((m: any) => m.name)));
        setWeeklyMenu(menu);
        setTotalStudents(total);
        setActiveStudents(active);
        setTotalMenuItems(menuCount);

        const today = new Date().getDay();
        const lastSentDay = Number(localStorage.getItem("lastSentDay") ?? today);
        let savedTeamIndex = Number(localStorage.getItem("currentTeamIndex") ?? 0);

        if (today !== lastSentDay) {
          savedTeamIndex = (savedTeamIndex + 1) % Math.max(1, teams.length);
          localStorage.setItem("currentTeamIndex", savedTeamIndex.toString());
          localStorage.setItem("lastSentDay", today.toString());
        }

        setTodaysTeam(teams[savedTeamIndex]?.members.map((m: any) => m.name) ?? []);
        const menuForToday = menu.find((m: any) => m.day === today) || menu[0] || { breakfast: '', lunch: '', dinner: '' };
        setTodaysMenu(menuForToday);
        setCurrentDay(today);

      } catch (err) {
        console.warn('Could not load dashboard data from backend', err);
      }
    })();

    return () => { mounted = false; };
  }, []);

  return (
    <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground">Kitchen Dashboard</h1>
          <p className="text-muted-foreground mt-1 sm:mt-2 text-sm sm:text-base">
            Today's menu and kitchen team
          </p>
        </div>
        <Badge variant="outline" className="text-sm sm:text-lg px-3 py-2 flex items-center gap-2">
          <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </Badge>
      </div>

      {/* Cards */}
      <div className="grid gap-6 sm:grid-cols-2">
        {/* Today's Menu */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center text-xl sm:text-2xl">
              <ChefHat className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6 text-primary" />
              Today's Menu
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Meals for {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            {["breakfast", "snack", "lunch", "dinner"].map((meal) =>
              todaysMenu[meal] ? (
                <div key={meal} className="flex items-center justify-between p-2 sm:p-3 rounded-lg bg-muted/50 text-sm sm:text-base">
                  <span className="font-semibold capitalize">{meal}</span>
                  <span className="text-muted-foreground">{todaysMenu[meal]}</span>
                </div>
              ) : null
            )}
          </CardContent>
        </Card>

        {/* Today's Kitchen Team */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center text-xl sm:text-2xl">
              <Users className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6 text-secondary" />
              Today's Kitchen Team
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">Students on duty for today</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 sm:space-y-3">
            {todaysTeam.map((student, index) => (
              <div key={index} className="flex items-center justify-between p-2 sm:p-3 rounded-lg bg-secondary/10 border border-secondary/20 text-sm sm:text-base">
                <span className="font-medium">{student}</span>
                <Badge variant="secondary" className="text-xs sm:text-sm">On Duty</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-foreground">{totalStudents}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Active Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-success">{activeStudents}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Kitchen Teams</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-foreground">{studentTeams.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Menu Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-primary">{totalMenuItems}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
