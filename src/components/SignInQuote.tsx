"use client";

import { useEffect, useState } from "react";

import { dialogue } from "@/data";
import TypingMessage from "@/components/TypingMessage";

/** Picked in the browser so that the sign-in page itself can be cached. */
const SignInQuote = () => {
  const [quote, setQuote] = useState<(typeof dialogue)[number]>();

  useEffect(() => {
    setQuote(dialogue[Math.floor(Math.random() * dialogue.length)]);
  }, []);

  if (!quote) return null;

  return (
    <blockquote className="space-y-2">
      <TypingMessage text={`"${quote.message}"`} />
      <footer className="text-sm">
        <TypingMessage text={quote.character} />
      </footer>
    </blockquote>
  );
};

export default SignInQuote;
