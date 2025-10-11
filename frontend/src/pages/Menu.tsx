import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Coffee, UtensilsCrossed } from "lucide-react";

const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function Menu() {
  const [weeklyMenu, setWeeklyMenu] = useState<any[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const base = import.meta.env.VITE_API_URL ?? '';
        const res = await fetch(`${base}/api/initialData`);
        if (!res.ok) throw new Error('no data');
        const data = await res.json();
        if (!mounted) return;
        setWeeklyMenu(data.menu ?? []);
      } catch (err) {
        console.warn('Could not load weekly menu from backend', err);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="container mx-auto py-8 px-4 space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-foreground">Weekly Menu</h1>
        <p className="text-muted-foreground mt-2">Complete food schedule for the week</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {weeklyMenu
          .sort((a, b) => a.day - b.day) // <-- sort by day ascending
          .map((menu) => (
            <Card key={menu.day} className="border-2 hover:border-primary transition-colors">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">{dayNames[menu.day - 1]}</CardTitle>
                  {menu.day === new Date().getDay() && (
                    <Badge variant="secondary">Today</Badge>
                  )}
                </div>
                <CardDescription>Day {menu.day} of weekly rotation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start space-x-3 p-3 rounded-lg bg-muted/50">
                  <Coffee className="h-5 w-5 text-primary mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">Breakfast</p>
                    <p className="text-sm text-muted-foreground">{menu.breakfast}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 rounded-lg bg-muted/50">
                  <UtensilsCrossed className="h-5 w-5 text-secondary mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">Lunch</p>
                    <p className="text-sm text-muted-foreground">{menu.lunch}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 rounded-lg bg-muted/50">
                  <UtensilsCrossed className="h-5 w-5 text-accent mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">Dinner</p>
                    <p className="text-sm text-muted-foreground">{menu.dinner}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
}
