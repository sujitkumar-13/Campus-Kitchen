import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Users } from "lucide-react";

export default function Students() {
  const [students, setStudents] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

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
        const teams = data.teams ?? [];

        // Map students with team number
        const allStudents = savedStudents.map((student: any) => {
          const teamIndex = teams.findIndex((team: any) =>
            team.members.some((m: any) => m._id === student._id)
          );
          return {
            id: student._id,
            name: student.name,
            active: student.status === "Active",
            team: teamIndex >= 0 ? teamIndex + 1 : 0
          };
        });

        setStudents(allStudents);
      } catch (err) {
        console.warn('Could not load students from backend', err);
      }
    })();

    return () => { mounted = false; };
  }, []);

  // Toggle student active status
  const toggleStatus = (id: string) => {
    setStudents(prev =>
      prev.map(student =>
        student.id === id ? { ...student, active: !student.active } : student
      )
    );
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeCount = students.filter(s => s.active).length;
  const inactiveCount = students.filter(s => !s.active).length;

  return (
    <div className="container mx-auto py-8 px-4 space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-foreground">Student Management</h1>
        <p className="text-muted-foreground mt-2">Manage student status and information</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{students.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">{activeCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Inactive</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{inactiveCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Student List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="mr-3 h-6 w-6 text-primary" />
            All Students
          </CardTitle>
          <CardDescription>Toggle student status and view team assignments</CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {filteredStudents.map((student) => (
              <div
                key={student.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="font-medium text-foreground">{student.name}</p>
                    <p className="text-sm text-muted-foreground">Team {student.team}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <Badge variant={student.active ? "secondary" : "destructive"}>
                    {student.active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
