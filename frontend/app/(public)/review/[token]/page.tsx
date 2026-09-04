import { Star, UtensilsCrossed } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function ReviewPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 py-10 text-foreground">
      <Card className="w-full max-w-xl border-0 shadow-[0_18px_50px_rgb(28_43_38/10%)]">
        <CardHeader>
          <div className="mb-3 grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground">
            <UtensilsCrossed className="size-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl">How was your experience?</CardTitle>
          <CardDescription>Your review is linked securely to a completed order. No financial details are shown.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6">
            <fieldset>
              <legend className="mb-3 text-sm font-medium">Overall rating</legend>
              <div className="flex gap-2" aria-label="Rating from one to five stars">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <label key={rating} className="cursor-pointer">
                    <input className="peer sr-only" type="radio" name="rating" value={rating} required />
                    <span className="grid size-10 place-items-center rounded-lg border border-border text-muted-foreground transition-colors peer-checked:border-amber-400 peer-checked:bg-amber-50 peer-checked:text-amber-700">
                      <Star className="size-5" aria-hidden="true" />
                      <span className="sr-only">{rating} stars</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="space-y-2">
              <Label htmlFor="comment">Comment (optional)</Label>
              <Textarea id="comment" name="comment" minLength={3} maxLength={1000} placeholder="Tell us about taste, value, portion, service, cleanliness, or packaging…" />
            </div>
            <Button type="submit" size="lg" className="w-full">Submit review</Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

