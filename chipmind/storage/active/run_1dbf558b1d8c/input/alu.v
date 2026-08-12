module alu (
    input  [7:0] a,
    input  [7:0] b,
    input  [1:0] op,
    output reg [7:0] y,
    output reg       carry
);

    wire [8:0] sum9 = {1'b0, a} + {1'b0, b ^ {8{op[0]}}} + op[0];

    always @(*) begin
        if (op[1]) begin
            y = op[0] ? (a ^ b) : (a & b);
            carry = 1'b0;
        end else begin
            y = sum9[7:0];
            carry = sum9[8] ^ op[0];
        end
    end

endmodule
