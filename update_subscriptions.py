from pathlib import Path
path = Path('src/components/subscriptions/Subscriptions.tsx')
text = path.read_text()
start = text.index('{plan.href ? (')
suffix_token = '\n                    ) : ('
suffix_start = text.index(suffix_token, start)
new_block = '''{plan.href ? (
                      <Button
                        asChild
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-md py-2 px-4 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none"
                        disabled={plan.disabled}
                      >
                        <a href={plan.href} target="_blank" rel="noreferrer">
                          {plan.cta}
                        </a>
                      </Button>'''
text = text[:start] + new_block + text[suffix_start:]
path.write_text(text)
