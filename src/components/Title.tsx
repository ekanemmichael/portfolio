/** Heading text whose letters rise into place when it scrolls into view. */
export const Title = ({ children }: { children: string }) => {
  let i = 0;
  return (
    <span data-reveal="letters">
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {children.split("\n").map((line, l) => (
          <span key={l} className="block">
            {line.split(" ").map((word, k) => (
              <span key={k}>
                {k > 0 && " "}
                <span className="word">
                  {[...word].map((c, j) => <span key={j} className="letter" style={{ transitionDelay: `${i++ * 28}ms` }}>{c}</span>)}
                </span>
              </span>
            ))}
          </span>
        ))}
      </span>
    </span>
  );
};
