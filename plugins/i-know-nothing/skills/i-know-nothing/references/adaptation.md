# Working with changing models, tools and rules

Use the current host's instructions and actual permissions. The files in this folder describe a workflow. They cannot add tools, authenticate a user, grant consent or change a provider's rules.

## At the start of consequential work

1. Identify the next claim you would need to support. Examples include “the form delivered a request” or “the formula recalculates.”
2. Check the tools that are available here, the target account or environment, and which operations are permitted. Use a small read-only inspection or an isolated sample if it would settle uncertainty. Avoid probing unrelated data or testing against real customers.
3. For behavior that may change, check the relevant current official documentation, release notes or service terms when available. Keep the source and date with consequential findings. A description of a feature cannot establish that this account has it.
4. Pick a route that the available evidence can support. If a limit changes, reassess before the next consequential step.

| Available evidence | Claim it can support | Check still needed |
| --- | --- | --- |
| Text, code or proposed commands | A draft exists in the conversation. | Run or apply it in the intended environment. |
| A file opened after saving | The observed content is present in that copy. | Exercise the behavior it promises. |
| A successful local test | The checked behavior worked under those conditions. | Verify integration, permissions and persistence in the target environment. |
| An accepted save or deployment | The service accepted the operation. | Read the destination back and exercise the user's path. |
| The person reports success | They report that it worked. | Attribute the report. Independently verify only if needed and authorized. |

## If a capability disappears

Keep the last good artifact. If the connection drops during a write, inspect the destination for the intended change before retrying. If status is unknown and duplication would matter, pause that action. Provide a precise way to check it. Never work around a denial or move private material to a different service by default.

Without a browser, inspect the source and give a specific visual or interaction check. Without live sources, use supplied evidence, identify stale assumptions and avoid time-sensitive promises. Without files, make the message itself useful with an editable draft, a calculation or a step the person can safely try.

## Maintaining the skill

Use this procedure after a change in model behavior, tools, host policy or language support, or after a repeatable failure. It requires an authorized maintainer. There is no background updater.

1. Reproduce the behavior with synthetic inputs. Record the date, host, model or version if known, available tools, applicable rule or source, observed failure and smallest case that reveals it. Exclude private transcripts and credentials.
2. Decide whether the issue belongs to the task, one specialist guide, a host-specific limitation or the core workflow. Keep changing product details out of the core. When a rule changes, follow it immediately.
3. Add an example that would catch a recurrence. Change the smallest relevant instruction. Compare the previous and candidate revisions using the blind evaluation when available. If only the guide was copied, run one ordinary case and one relevant failure case against both versions.
4. Keep the previous revision until the candidate meets the evaluation criteria. Record what improved, what regressed, what was untested and how to revert. Obtain authority before changing a shared or installed copy. Read back the changed destination and check behavior in a fresh session before reporting activation.

If a result is inconclusive, retain the safer supported procedure and document the open question. A single strong answer does not establish general improvement.
