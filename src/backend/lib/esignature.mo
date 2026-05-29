import List "mo:core/List";
import CapaTypes "../types/capa";
import DeviationTypes "../types/deviations";
import Common "../types/common";

/// Domain logic for e-signature operations on CAPAs and Deviations.
module {

  public func signCapa(
    capas : List.List<CapaTypes.Capa>,
    caller : Common.UserId,
    id : Common.RecordId,
    note : ?Text,
    now : Common.Timestamp,
  ) : { #ok; #err : Text } {
    var result : { #ok; #err : Text } = #err "CAPA not found";
    capas.mapInPlace(
      func(c : CapaTypes.Capa) : CapaTypes.Capa {
        if (c.id == id) {
          switch (c.eSignature) {
            case (?existing) {
              if (existing.revokedBy == null) {
                result := #err "CAPA is already signed";
                c;
              } else {
                result := #ok;
                { c with eSignature = ?{
                  signerPrincipal = caller;
                  signedAt        = now;
                  note;
                  revokedBy       = null;
                  revokedAt       = null;
                  revokeReason    = null;
                }};
              };
            };
            case (null) {
              result := #ok;
              { c with eSignature = ?{
                signerPrincipal = caller;
                signedAt        = now;
                note;
                revokedBy       = null;
                revokedAt       = null;
                revokeReason    = null;
              }};
            };
          };
        } else { c };
      }
    );
    result;
  };

  public func revokeCapaESignature(
    capas : List.List<CapaTypes.Capa>,
    caller : Common.UserId,
    id : Common.RecordId,
    reason : ?Text,
    now : Common.Timestamp,
  ) : { #ok : Principal; #err : Text } {
    var result : { #ok : Principal; #err : Text } = #err "CAPA not found";
    capas.mapInPlace(
      func(c : CapaTypes.Capa) : CapaTypes.Capa {
        if (c.id == id) {
          switch (c.eSignature) {
            case (null) { result := #err "CAPA has no active signature"; c };
            case (?sig) {
              if (sig.revokedBy != null) {
                result := #err "Signature already revoked";
                c;
              } else {
                result := #ok(sig.signerPrincipal);
                { c with eSignature = ?{ sig with
                  revokedBy    = ?caller;
                  revokedAt    = ?now;
                  revokeReason = reason;
                }};
              };
            };
          };
        } else { c };
      }
    );
    result;
  };

  public func signDeviation(
    deviations : List.List<DeviationTypes.Deviation>,
    caller : Common.UserId,
    id : Common.RecordId,
    note : ?Text,
    now : Common.Timestamp,
  ) : { #ok; #err : Text } {
    var result : { #ok; #err : Text } = #err "Deviation not found";
    deviations.mapInPlace(
      func(d : DeviationTypes.Deviation) : DeviationTypes.Deviation {
        if (d.id == id) {
          switch (d.eSignature) {
            case (?existing) {
              if (existing.revokedBy == null) {
                result := #err "Deviation is already signed";
                d;
              } else {
                result := #ok;
                { d with eSignature = ?{
                  signerPrincipal = caller;
                  signedAt        = now;
                  note;
                  revokedBy       = null;
                  revokedAt       = null;
                  revokeReason    = null;
                }};
              };
            };
            case (null) {
              result := #ok;
              { d with eSignature = ?{
                signerPrincipal = caller;
                signedAt        = now;
                note;
                revokedBy       = null;
                revokedAt       = null;
                revokeReason    = null;
              }};
            };
          };
        } else { d };
      }
    );
    result;
  };

  public func revokeDeviationESignature(
    deviations : List.List<DeviationTypes.Deviation>,
    caller : Common.UserId,
    id : Common.RecordId,
    reason : ?Text,
    now : Common.Timestamp,
  ) : { #ok : Principal; #err : Text } {
    var result : { #ok : Principal; #err : Text } = #err "Deviation not found";
    deviations.mapInPlace(
      func(d : DeviationTypes.Deviation) : DeviationTypes.Deviation {
        if (d.id == id) {
          switch (d.eSignature) {
            case (null) { result := #err "Deviation has no active signature"; d };
            case (?sig) {
              if (sig.revokedBy != null) {
                result := #err "Signature already revoked";
                d;
              } else {
                result := #ok(sig.signerPrincipal);
                { d with eSignature = ?{ sig with
                  revokedBy    = ?caller;
                  revokedAt    = ?now;
                  revokeReason = reason;
                }};
              };
            };
          };
        } else { d };
      }
    );
    result;
  };
};
