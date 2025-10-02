import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, ChefHat, Users } from "lucide-react";
import { studentTeams, weeklyMenu } from "@/data/initialData";

export default function Dashboard() {
  const todayIndex = new Date().getDay(); // JS day index (0=Sun, 1=Mon, ..., 5=Fri, 6=Sat)
  // Use find() to reliably match the menu item where menu.day equals today's JS index (5 for Friday)
  const initialMenu = weeklyMenu.find(m => m.day === todayIndex) || weeklyMenu[0];

  const [currentDay, setCurrentDay] = useState(todayIndex);
  const [todaysTeam, setTodaysTeam] = useState<string[]>([]);
  const [todaysMenu, setTodaysMenu] = useState(initialMenu);

  useEffect(() => {
    const today = new Date().getDay();
    const lastSentDay = Number(localStorage.getItem("lastSentDay") ?? today);
    let savedTeamIndex = Number(localStorage.getItem("currentTeamIndex") ?? 0);

    if (today !== lastSentDay) {
      savedTeamIndex = (savedTeamIndex + 1) % studentTeams.length;
      localStorage.setItem("currentTeamIndex", savedTeamIndex.toString());
      localStorage.setItem("lastSentDay", today.toString());
    }

    setTodaysTeam(studentTeams[savedTeamIndex]);
    
    // Ensure the menu is updated inside useEffect as well
    const menuForToday = weeklyMenu.find(m => m.day === today);
    if (menuForToday) {
      setTodaysMenu(menuForToday);
    }
    
    setCurrentDay(today);
  }, []);

  return (
    <div className="container mx-auto py-8 px-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-foreground">Kitchen Dashboard</h1>
          <p className="text-muted-foreground mt-2">Today's menu and kitchen team</p>
        </div>
        <Badge variant="outline" className="text-lg px-4 py-2">
          <Calendar className="mr-2 h-5 w-5" />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Today's Menu */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <ChefHat className="mr-3 h-6 w-6 text-primary" />
              Today's Menu
            </CardTitle>
            <CardDescription>Meals for {new Date().toLocaleDateString('en-US', { weekday: 'long' })}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <span className="font-semibold text-foreground">Breakfast</span>
                <span className="text-muted-foreground">{todaysMenu.breakfast}</span>
              </div>
              {todaysMenu.snack && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <span className="font-semibold text-foreground">Snack</span>
                  <span className="text-muted-foreground">{todaysMenu.snack}</span>
                </div>
              )}
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <span className="font-semibold text-foreground">Lunch</span>
                <span className="text-muted-foreground">{todaysMenu.lunch}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <span className="font-semibold text-foreground">Dinner</span>
                <span className="text-muted-foreground">{todaysMenu.dinner}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Today's Kitchen Team */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <Users className="mr-3 h-6 w-6 text-secondary" />
              Today's Kitchen Team
            </CardTitle>
            {/* FIX: Changed "tomorrow" to "today" */}
            <CardDescription>Students on duty for today</CardDescription> 
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todaysTeam.map((student, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-secondary/10 border border-secondary/20">
                  <span className="font-medium text-foreground">{student}</span>
                  <Badge variant="secondary">On Duty</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{studentTeams.flat().length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">{studentTeams.flat().length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Kitchen Teams</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{studentTeams.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Menu Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{weeklyMenu.length * 3}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}