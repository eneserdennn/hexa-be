import * as admin from "firebase-admin";
import * as functions from "firebase-functions/v1";

admin.initializeApp();

const EMULATOR = true;
if (EMULATOR) {
  console.log("Using Firestore emulator");
  admin.firestore().settings({
    host: "localhost:8080",
    ssl: false,
  });
}

const setCorsHeaders = (
  res: functions.Response,
  methods: string
): void => {
  res.set("Access-Control-Allow-Origin", "*");
  if (res.req.method === "OPTIONS") {
    res.set("Access-Control-Allow-Methods", methods);
    res.set("Access-Control-Allow-Headers", "Content-Type");
    res.status(204).send("");
  }
};

export const processLogoRequest = functions.firestore
  .document("logoRequests/{requestId}")
  .onCreate(async (snapshot, context) => {
    const requestId = context.params.requestId;

    console.log(`Processing logo request: ${requestId}`);

    try {
      const delayInSeconds = Math.floor(Math.random() * 31) + 30;

      await new Promise((resolve) => setTimeout(
        resolve, delayInSeconds * 1000));

      const mockImageUrl = `https://picsum.photos/500/500?random=${Math.floor(
        Math.random() * 1000
      )}`;

      await snapshot.ref.update({
        status: "done",
        completedAt: new Date(),
        resultImageUrl: mockImageUrl,
      });

      console.log(`Logo request completed: ${requestId}`);
      return null;
    } catch (error) {
      console.error(`Error processing logo request: ${requestId}`, error);

      await snapshot.ref.update({
        status: "failed",
        error: "An error occurred during logo generation",
      });

      throw error;
    }
  });

export const createLogo = functions.https.onRequest(
  async (req, res) => {
    setCorsHeaders(res, "POST");
    if (req.method === "OPTIONS") return;

    if (req.method !== "POST") {
      res.status(405).send({error: "Method Not Allowed"});
      return;
    }

    try {
      const {prompt} = req.body;

      if (!prompt) {
        res.status(400).send({
          error: "Missing required fields: prompt is required",
        });
        return;
      }

      const requestRef = await admin.firestore()
        .collection("logoRequests")
        .add({
          prompt,
          status: "processing",
          createdAt: new Date(),
        });

      res.status(200).send({
        success: true,
        requestId: requestRef.id,
        message: "Logo request created successfully",
      });
    } catch (error) {
      console.error("Error creating logo request:", error);
      res.status(500).send({
        error: "Server error occurred while processing request",
      });
    }
  }
);

export const getLogoStatus = functions.https.onRequest(async (req, res) => {
  setCorsHeaders(res, "GET");
  if (req.method === "OPTIONS") return;

  if (req.method !== "GET") {
    res.status(405).send({error: "Method Not Allowed"});
    return;
  }

  try {
    const requestId = req.query.requestId as string;

    if (!requestId) {
      res.status(400).send({
        error: "Missing required query parameter: requestId",
      });
      return;
    }

    const requestDoc = await admin.firestore()
      .collection("logoRequests")
      .doc(requestId)
      .get();

    if (!requestDoc.exists) {
      res.status(404).send({error: "Logo request not found"});
      return;
    }

    const requestData = requestDoc.data();

    res.status(200).send({
      success: true,
      requestId,
      status: requestData?.status,
      resultImageUrl: requestData?.resultImageUrl || null,
      createdAt: requestData?.createdAt,
      completedAt: requestData?.completedAt || null,
    });
  } catch (error) {
    console.error("Error getting logo request status:", error);
    res.status(500).send({
      error: "Server error occurred while getting request status",
    });
  }
});
