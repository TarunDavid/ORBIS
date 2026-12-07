from ai_engine.services import LLMService

class SimulatorService:
    @staticmethod
    def process_turn(scenario_system_prompt: str, transcript: list) -> str:
        """
        Sends the current scenario transcript to the LLM to get the simulator's next response.
        """
        messages = [{"role": "system", "content": scenario_system_prompt}]
        messages.extend(transcript)
        
        try:
            output = LLMService.chat(messages=messages, max_tokens=256)
            return output['choices'][0]['message']['content'].strip()
        except Exception as e:
            print(f"Simulation chat error: {e}")
            return "Simulation paused due to an engine error. Please try again."

    @staticmethod
    def evaluate_attempt(scenario_system_prompt: str, transcript: list) -> dict:
        """
        Asks the LLM to grade the user's performance in the role-play scenario out of 100
        and provide constructive feedback.
        """
        # Grade as a neutral evaluator (not in the persona's voice), with the
        # persona brief and transcript given as context.
        lines = []
        for msg in transcript:
            speaker = 'Trainee' if msg.get('role') == 'user' else 'Role-play character'
            lines.append(f"{speaker}: {msg.get('content', '')}")
        transcript_text = "\n".join(lines) or "(no messages)"

        messages = [
            {
                "role": "system",
                "content": (
                    "You are an expert trainer evaluating a trainee's performance in a role-play exercise. "
                    "Respond only with a JSON object."
                ),
            },
            {
                "role": "user",
                "content": (
                    f"Role-play character brief:\n{scenario_system_prompt}\n\n"
                    f"Transcript:\n{transcript_text}\n\n"
                    "Evaluate how well the trainee handled the situation. Return JSON with two keys: "
                    '{"score": <number between 0 and 100>, "feedback": "<2-4 sentences of constructive feedback>"}'
                ),
            },
        ]

        try:
            output = LLMService.generate_json(messages, max_tokens=512, retries=2) or {}
            score = float(output.get('score', 0))
            return {
                "score": max(0.0, min(100.0, score)),
                "feedback": str(output.get('feedback', '')).strip(),
            }
        except Exception as e:
            print(f"Simulation evaluation error: {e}")
            return {"score": 0.0, "feedback": "Could not generate feedback due to an engine error."}
