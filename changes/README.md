# Change log

One file per team member, so two people never edit the same file and cause merge conflicts.
**Newest entry goes at the top.** Read all of these after pulling to see what is new.

| Member | Git author name | File | Area |
|---|---|---|---|
| Bilawal | `Bialwal13` | [bilawal.md](./bilawal.md) | Platform admin, owner catalog and finance |
| Hamza | `Hamza` | [hamza.md](./hamza.md) | Procurement and supplier portal |
| Hassan | `hassanMughis` | [hassan.md](./hassan.md) | Marketplace, fulfillment and rider delivery |
| Abdullah | not seen yet | [abdullah.md](./abdullah.md) | Retail POS and branch management |

## Rule (people and AI agents)

Before every push, add an entry to **your own** file and commit it together with your work.
Never edit another member's file. Find your file from `git config user.name` using the table above;
if the name is not listed, ask which member you are working for and add the name to the table.

## Entry format

```markdown
## YYYY-MM-DD — short title
- **Added:** new screens or files
- **Changed:** existing behaviour or files you modified
- **Fixed:** bugs fixed
- **Affects others:** shared files, types, database or data that teammates depend on (or "Nothing")
```

Leave out the lines that do not apply, except **Affects others**.
