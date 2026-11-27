import { createConfirm } from '@ui-sdk/react/alert-dialog'
import { createAgent, registerTools } from '@ui-sdk/react/agent'

export const agentConfirm = createConfirm<{ message: string }>()

function createAppAgent() {
  const agent = createAgent({
    allow: (step, { signal }) => {
      if (!step.confirm) {
        return true
      }

      signal.addEventListener('abort', () => agentConfirm.controller.close())

      return agentConfirm({ message: step.confirm })
    },
  })

  const unregister = registerTools(agent, { allow: () => true })

  if (import.meta.env.DEV) {
    import.meta.hot.dispose(unregister)
    Object.assign(window, { agent })
  }

  return agent
}

export const agent = typeof window === 'undefined' ? null : createAppAgent()
