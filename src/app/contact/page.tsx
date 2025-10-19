import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

const team = [
  { name: 'Arathi', role: 'Frontend Developer', initials: 'AD' },
  { name: 'Vishal', role: 'Backend Developer', initials: 'VD' },
  { name: 'Priya', role: 'AI Developer', initials: 'PD' },
  { name: 'Raj', role: 'UI/UX Designer', initials: 'RD' },
  { name: 'Thejas', role: 'Project Lead', initials: 'TL' },
];

async function submitContactForm(formData: FormData) {
  'use server';
  const name = formData.get('name');
  const email = formData.get('email');
  const message = formData.get('message');
  
  // In a real app, you would process this data, e.g., send an email or save to a database.
  console.log({ name, email, message });
  
  // We can't return a toast or redirect from a server action easily without more setup.
  // For this example, we'll just log it. A full implementation might use revalidatePath or a library.
}

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-16 sm:py-24">
          <div className="text-center">
            <h1 className="font-headline text-4xl md:text-5xl font-bold">Meet the Team</h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              The passionate minds behind AgriGenius AI, dedicated to revolutionizing agriculture.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {team.map((member) => (
              <Card key={member.name} className="text-center">
                <CardHeader className="items-center">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={`https://picsum.photos/seed/${member.name}/100/100`} data-ai-hint="person photo" />
                    <AvatarFallback>{member.initials}</AvatarFallback>
                  </Avatar>
                </CardHeader>
                <CardContent>
                  <h3 className="text-lg font-bold">{member.name}</h3>
                  <p className="text-primary">{member.role}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-24 grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
            <div>
              <h2 className="font-headline text-3xl md:text-4xl font-bold">Get in Touch</h2>
              <p className="mt-4 text-muted-foreground text-lg">
                Have a question, feedback, or just want to say hello? We&apos;d love to hear from you.
              </p>
            </div>
            <Card>
              <CardContent className="p-6">
                <form action={submitContactForm} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" name="name" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea id="message" name="message" required />
                  </div>
                  <Button type="submit" className="w-full">Send Message</Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
