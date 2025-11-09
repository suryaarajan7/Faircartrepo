export interface RoutingResult {
    agent: string;
    action: string;
    params: any;
}

class SubAgentRouter {
    async route(englishText: string): Promise<RoutingResult> {
        try {
            // In a real app, this sends the user's query to a backend service
            // that uses NLU/NLP to determine the correct sub-agent to handle the request.
            const response = await fetch('/api/v1/agent/route', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: englishText })
            });
            
            if (!response.ok) {
                throw new Error(`Routing API failed with status ${response.status}`);
            }

            const data = await response.json();
            return {
                agent: data.agent,
                action: data.action,
                params: data.params
            };
        } catch (error) {
            console.error('Routing error (fallback enabled):', error);
            // Fallback for demo purposes if the API call fails or doesn't exist.
            // It assumes any unrecognized command is a product search.
            return {
                agent: 'search_agent',
                action: 'query',
                params: { query: englishText, filters: {} }
            };
        }
    }
}

export default new SubAgentRouter();
