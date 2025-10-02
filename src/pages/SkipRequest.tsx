import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { AlertCircle, Send } from "lucide-react";

export default function SkipRequest() {
  const [formData, setFormData] = useState({
    name: "",
    date: "",
    reason: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.date || !formData.reason) {
      toast.error("Please fill all fields");
      return;
    }

    // In a real app, this would send to backend/Discord
    toast.success("Skip request submitted successfully!");
    setFormData({ name: "", date: "", reason: "" });
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-foreground">Skip Kitchen Duty</h1>
          <p className="text-muted-foreground mt-2">Submit a request to skip your kitchen turn</p>
        </div>

        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertCircle className="mr-3 h-6 w-6 text-warning" />
              Skip Request Form
            </CardTitle>
            <CardDescription>
              Fill out this form if you need to skip your kitchen duty. The food coordinator will be notified.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input
                  id="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date to Skip</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Reason</Label>
                <Textarea
                  id="reason"
                  placeholder="Please explain why you need to skip kitchen duty..."
                  className="min-h-[120px]"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                />
              </div>

              <Button type="submit" className="w-full" size="lg">
                <Send className="mr-2 h-5 w-5" />
                Submit Request
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-primary bg-muted/50">
          <CardContent className="pt-6">
            <h3 className="font-semibold text-foreground mb-2">Important Notes:</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
              <li>Submit requests at least 24 hours in advance</li>
              <li>Valid reasons include medical emergencies, family events, or academic commitments</li>
              <li>You may be asked to swap with another team member</li>
              <li>Frequent skip requests may require coordinator approval</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
