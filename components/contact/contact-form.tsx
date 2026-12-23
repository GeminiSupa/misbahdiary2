"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Send, MessageCircle } from "lucide-react";
import { TURNSTILE_SITE_KEY, TurnstileWidget } from "@/components/security/turnstile-widget";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(3, "Subject must be at least 3 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  website: z.literal("").optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const captchaRequired = Boolean(TURNSTILE_SITE_KEY);
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  const onSubmit = (values: ContactFormValues) => {
    startTransition(async () => {
      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ ...values, turnstileToken: captchaToken ?? undefined }),
        });

        const data = await response.json();

        if (data.success) {
          toast({
            title: "Message Sent",
            description: data.message || "Your message has been sent successfully. We'll get back to you soon!",
            variant: "success",
          });
          form.reset();
        } else {
          toast({
            title: "Error",
            description: data.message || "Failed to send message. Please try again or email us directly at info@ux4u.online",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Contact form submission error:", error);
        toast({
          title: "Error",
          description: "Failed to send message. Please try again later or email us directly at info@ux4u.online",
          variant: "destructive",
        });
      } finally {
        // Security-check tokens are single-use.
        if (captchaRequired) setCaptchaResetKey((key) => key + 1);
      }
    });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <input
        type="text"
        {...form.register("website")}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          {...form.register("name")}
          placeholder="Your name"
          disabled={isPending}
        />
        {form.formState.errors.name && (
          <p className="text-sm text-destructive">
            {form.formState.errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          {...form.register("email")}
          placeholder="your.email@example.com"
          disabled={isPending}
        />
        {form.formState.errors.email && (
          <p className="text-sm text-destructive">
            {form.formState.errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="subject">Subject</Label>
        <Input
          id="subject"
          {...form.register("subject")}
          placeholder="What is this regarding?"
          disabled={isPending}
        />
        {form.formState.errors.subject && (
          <p className="text-sm text-destructive">
            {form.formState.errors.subject.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          {...form.register("message")}
          placeholder="Your message..."
          rows={5}
          disabled={isPending}
        />
        {form.formState.errors.message && (
          <p className="text-sm text-destructive">
            {form.formState.errors.message.message}
          </p>
        )}
      </div>

      <TurnstileWidget onToken={setCaptchaToken} resetKey={captchaResetKey} className="min-h-[65px] w-full" />

      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          type="submit"
          disabled={isPending || (captchaRequired && !captchaToken)}
          className="w-full sm:w-auto flex-1"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Send via Email
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() => {
            window.open("https://wa.me/923255116929", "_blank", "noopener,noreferrer");
          }}
          className="flex-1"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </Button>
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Or contact us directly:{" "}
        <a href="mailto:info@ux4u.online" className="text-primary hover:underline">
          info@ux4u.online
        </a>{" "}
        |{" "}
        <a
          href="https://wa.me/923255116929"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          +92 325 511 6929
        </a>
      </p>
    </form>
  );
}
