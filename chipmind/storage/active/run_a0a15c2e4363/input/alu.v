module alu (
    input  [7:0] a,
    input  [7:0] b,
    input  [1:0] op,
    output reg [7:0] y,
    output reg       carry
);

    wire [7:0] b_mod = op[0] ? ~b : b;
    wire [8:0] sum = {1'b0, a} + {1'b0, b_mod} + op[0];
    wire [7:0] logic_res = op[0] ? (a ^ b) : (a & b);

    always @(*) begin
        y = op[1] ? logic_res : sum[7:0];
        carry = op[1] ? 1'b0 : (sum[8] ^ op[0]);
    end

endmodule
