import Link from "next/link";
import { BusFront, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-background">
      <div className="rounded-full bg-primary/10 p-4 mb-4">
        <BusFront className="h-8 w-8 text-primary" />
      </div>
      <h1 className="text-3xl font-bold text-foreground mb-2">404</h1>
      <p className="text-sm text-muted-foreground max-w-md mb-6">
        The requested page could not be found.
      </p>
      <Link href="/">
        <Button>
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Button>
      </Link>
    </div>
  );
}
