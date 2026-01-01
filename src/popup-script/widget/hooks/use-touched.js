import useAppState from "./use-app-state";

const useTouched = (sessionId) => {
  const {
    profile,
  } = useAppState([
    "profile",
  ]);

  const touched = !!profile?.settings?.sessionsView?.[sessionId]?.touched;
  return touched;
};

export default useTouched;
