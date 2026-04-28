import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createActivation,
  updateActivationStatus,
  getActivationByDiscordId,
} from "./db";
import { assignRoleToUser } from "./discord";
import { ACTIVATION_PRODUCTS } from "./products";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  activation: router({
    /**
     * Free activation - creates a pending activation record
     */
    activateFree: publicProcedure
      .input(
        z.object({
          discordUsername: z.string().min(1),
          discordId: z.string().min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          // Check if already activated
          const existing = await getActivationByDiscordId(input.discordId);
          if (existing && existing.status === "active") {
            return {
              success: false,
              message: "هذا الحساب مفعل بالفعل",
            };
          }

          // Create activation record
          const result = await createActivation({
            userId: ctx.user?.id || 1,
            discordUsername: input.discordUsername,
            discordId: input.discordId,
            activationType: "free",
            roleId: ACTIVATION_PRODUCTS.FREE.roleId,
          });

          const activationId = (result as any).insertId || 1;

          // Try to assign role in Discord
          let roleAssigned = false;
          try {
            roleAssigned = await assignRoleToUser(
              input.discordId,
              ACTIVATION_PRODUCTS.FREE.roleId
            );
          } catch (error) {
            console.warn("[Activation] Discord bot not available, marking as pending", error);
            roleAssigned = false;
          }

          // Update status
          if (roleAssigned) {
            await updateActivationStatus(activationId, "active");
          } else {
            // Mark as pending if bot is not available
            await updateActivationStatus(activationId, "pending");
          }

          return {
            success: true,
            activationId,
            message: "تم حفظ طلب التفعيل بنجاح! سيتم إضافة رتبة Visitor قريباً",
          };
        } catch (error) {
          console.error("[Activation] Error in activateFree:", error);
          return {
            success: false,
            message: "حدث خطأ أثناء التفعيل",
          };
        }
      }),

    /**
     * Request instant interview activation (opens a ticket)
     */
    requestInstantInterview: publicProcedure
      .input(
        z.object({
          discordUsername: z.string().min(1),
          discordId: z.string().min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          // Check if already has instant activation
          const existing = await getActivationByDiscordId(input.discordId);
          if (existing && existing.activationType === "paid") {
            return {
              success: false,
              message: "لديك طلب مقابلة فورية بالفعل",
            };
          }

          // Create activation record with pending status
          const result = await createActivation({
            userId: ctx.user?.id || 1,
            discordUsername: input.discordUsername,
            discordId: input.discordId,
            activationType: "paid",
            roleId: ACTIVATION_PRODUCTS.INSTANT.roleId,
          });

          const activationId = (result as any).insertId || 1;

          return {
            success: true,
            activationId,
            message: `تم إنشاء طلب المقابلة الفورية بنجاح! رقم الطلب: ${activationId}`,
            ticketInstructions:
              "افتح تكيت في قناة #support وأخبرنا برقم الطلب هذا",
          };
        } catch (error) {
          console.error("[Activation] Error in requestInstantInterview:", error);
          return {
            success: false,
            message: "حدث خطأ أثناء إنشاء الطلب",
          };
        }
      }),

    /**
     * Get activation status by Discord ID
     */
    getStatus: publicProcedure
      .input(z.object({ discordId: z.string() }))
      .query(async ({ input }) => {
        try {
          const activation = await getActivationByDiscordId(input.discordId);
          return {
            activated: activation?.status === "active",
            activation,
          };
        } catch (error) {
          console.error("[Activation] Error in getStatus:", error);
          return {
            activated: false,
            activation: null,
          };
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
