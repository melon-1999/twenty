// The guest's booking or cancellation is already saved at this point, so a
// failing follow-up must not turn the answer into an error page.
export const runFollowUp = async (
  description: string,
  followUp: () => Promise<void>,
): Promise<void> => {
  try {
    await followUp();
  } catch (error) {
    console.error(`[sales-kit] ${description} failed`, error);
  }
};
