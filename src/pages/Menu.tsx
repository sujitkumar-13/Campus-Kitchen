import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Coffee, Sandwich, UtensilsCrossed } from "lucide-react";
import { weeklyMenu } from "@/data/initialData";

const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function Menu() {
  return (
    <div className="container mx-auto py-8 px-4 space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-foreground">Weekly Menu</h1>
        <p className="text-muted-foreground mt-2">Complete food schedule for the week</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {weeklyMenu.map((menu) => (
          <Card key={menu.day} className="border-2 hover:border-primary transition-colors">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">{dayNames[menu.day - 1]}</CardTitle>
                {menu.day === new Date().getDay() && (
                  <Badge variant="secondary">Today</Badge>
                )}
              </div>
              <CardDescription>Day {menu.day + 1} of weekly rotation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start space-x-3 p-3 rounded-lg bg-muted/50">
                <Coffee className="h-5 w-5 text-primary mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">Breakfast</p>
                  <p className="text-sm text-muted-foreground">{menu.breakfast}</p>
                </div>
              </div>

              {menu.snack && (
                <div className="flex items-start space-x-3 p-3 rounded-lg bg-muted/50">
                  <Sandwich className="h-5 w-5 text-warning mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">Snack</p>
                    <p className="text-sm text-muted-foreground">{menu.snack}</p>
                  </div>
                </div>
              )}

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
